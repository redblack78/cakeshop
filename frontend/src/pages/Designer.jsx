import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, money } from '../api';
import CakeStage from '../cake/CakeStage';
import { CakeOptions, DecoratePanel, DrawTools } from '../cake/Panels';
import { composePreview } from '../cake/composePreview';
import { BRUSH_COLORS, FROSTINGS } from '../cake/geometry';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n/I18nContext';

const DRAFT_KEY = 'cake_draft';
const DEFAULTS = { name: 'My custom cake', shape: 'round', size: 'medium', flavor: 'vanilla', frosting: FROSTINGS[0].value, special_instructions: '' };

export default function Designer() {
  const { user, loading } = useAuth();
  const { addDesign } = useCart();
  const toast = useToast();
  const { t, tx } = useI18n();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [options, setOptions] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [design, setDesign] = useState(DEFAULTS);
  const [placed, setPlaced] = useState([]);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState('cake');
  const [brush, setBrush] = useState({ color: BRUSH_COLORS[0], size: 10, erase: false });
  const [canUndo, setCanUndo] = useState(false);
  const [designId, setDesignId] = useState(params.get('design'));
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef();
  const nextUid = useRef(1);

  const byId = useMemo(() => Object.fromEntries(catalog.map((e) => [e.id, e])), [catalog]);
  const update = (patch) => setDesign((d) => ({ ...d, ...patch }));

  // Load options + decorations, then either an existing design (?design=ID) or a saved draft.
  useEffect(() => {
    api('/design-options/').then(setOptions).catch((e) => toast(t(e.message), 'error'));
    api('/design-elements/').then(setCatalog).catch((e) => toast(t(e.message), 'error'));
  }, [toast]);

  useEffect(() => {
    if (loading) return;
    const withUids = (list) => list.map((p) => ({ ...p, uid: nextUid.current++ }));
    if (designId) {
      if (!user) { navigate('/login', { state: { from: `/designer?design=${designId}` } }); return; }
      api(`/designs/${designId}/`)
        .then((d) => {
          setDesign({
            name: d.name, shape: d.shape, size: d.size, flavor: d.flavor,
            frosting: d.frosting_color, special_instructions: d.special_instructions || '',
          });
          setPlaced(withUids(d.placements));
          canvasRef.current.load(d.drawing_data);
        })
        .catch((e) => { toast(t(e.message), 'error'); setDesignId(null); });
      return;
    }
    const draft = sessionStorage.getItem(DRAFT_KEY);
    if (draft) {
      sessionStorage.removeItem(DRAFT_KEY);
      const d = JSON.parse(draft);
      setDesign(d.design);
      setPlaced(withUids(d.placed));
      canvasRef.current.load(d.drawing);
      toast(t('Your unsaved design is back.'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const selectedItem = placed.find((p) => p.uid === selected) || null;
  const patchPlaced = (uid, patch) => setPlaced((list) => list.map((p) => (p.uid === uid ? { ...p, ...patch } : p)));

  const addElement = (elementId, x = 0.5 + (Math.random() - 0.5) * 0.3, y = 0.5 + (Math.random() - 0.5) * 0.3) => {
    const el = byId[elementId];
    if (!el) return;
    const uid = nextUid.current++;
    setPlaced((list) => [...list, { uid, element: el.id, emoji: el.emoji, x, y, scale: 1, rotation: 0 }]);
    setSelected(uid);
    setTab('decorate');
  };
  const removeSelected = useCallback(() => {
    setPlaced((list) => list.filter((p) => p.uid !== selected));
    setSelected(null);
  }, [selected]);
  const duplicateSelected = () => {
    if (!selectedItem) return;
    const uid = nextUid.current++;
    setPlaced((list) => [...list, { ...selectedItem, uid, x: Math.min(1, selectedItem.x + 0.05), y: Math.min(1, selectedItem.y + 0.05) }]);
    setSelected(uid);
  };
  const bringToFront = () => {
    if (!selectedItem) return;
    setPlaced((list) => [...list.filter((p) => p.uid !== selected), selectedItem]);
  };

  // Delete / Backspace removes the selected decoration (unless the user is typing).
  useEffect(() => {
    const onKey = (e) => {
      if (selected == null || !['Delete', 'Backspace'].includes(e.key)) return;
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      e.preventDefault();
      removeSelected();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, removeSelected]);

  const price = useMemo(() => {
    if (!options) return 0;
    const size = options.sizes.find((s) => s.value === design.size);
    const flavor = options.flavors.find((f) => f.value === design.flavor);
    return Number(size?.price || 0) + Number(flavor?.extra || 0) + placed.reduce((sum, p) => sum + Number(byId[p.element]?.price || 0), 0);
  }, [options, design.size, design.flavor, placed, byId]);

  const reset = () => {
    if (!window.confirm(t('Start over? Your drawing and decorations will be removed.'))) return;
    setDesign(DEFAULTS);
    setPlaced([]);
    setSelected(null);
    canvasRef.current.load('');
    setDesignId(null);
    setParams({}, { replace: true });
  };
  const clearDrawing = () => {
    if (canvasRef.current.isBlank() || window.confirm(t('Clear the whole drawing?'))) canvasRef.current.clear();
  };

  async function save() {
    if (!user) {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ design, placed, drawing: canvasRef.current.toDataURL() }));
      toast(t('Log in to save your cake. Your design will be waiting.'), 'error');
      navigate('/login', { state: { from: '/designer' } });
      return null;
    }
    setBusy(true);
    try {
      const canvas = canvasRef.current;
      const payload = {
        name: design.name.trim() || 'My custom cake',
        shape: design.shape,
        size: design.size,
        flavor: design.flavor,
        frosting_color: design.frosting,
        special_instructions: (design.special_instructions || '').trim(),
        drawing_data: canvas.isBlank() ? '' : canvas.toDataURL(),
        preview_image: composePreview({ ...design, placed, drawing: canvas.element() }),
        placements: placed.map(({ element, x, y, scale, rotation }) => ({
          element, x: +x.toFixed(4), y: +y.toFixed(4), scale: +scale.toFixed(3), rotation: +rotation.toFixed(1),
        })),
      };
      const saved = designId
        ? await api(`/designs/${designId}/`, { method: 'PUT', body: payload })
        : await api('/designs/', { method: 'POST', body: payload });
      setDesignId(String(saved.id));
      setParams({ design: saved.id }, { replace: true });
      return saved;
    } catch (e) {
      toast(t(e.message), 'error');
      return null;
    } finally {
      setBusy(false);
    }
  }

  const onSave = async () => { if (await save()) toast(t('Design saved. Find it under My designs.')); };
  const onAddToCart = async () => {
    const saved = await save();
    if (!saved) return;
    try {
      await addDesign(saved.id);
      toast(t('Added to your cart.'));
      navigate('/cart');
    } catch (e) {
      toast(t(e.message), 'error');
    }
  };

  return (
    <main className="page designer">
      <header className="page-head">
        <h1>{t('Cake designer')}</h1>
        <p>{t('Draw on the frosting, add decorations, and we will bake it just like your preview.')}</p>
      </header>

      <div className="designer-grid">
        <section aria-label={t('Cake preview')} className="stage-col">
          <CakeStage
            shape={design.shape} flavor={design.flavor} frosting={design.frosting}
            placed={placed} selected={selected} onSelect={setSelected}
            onMove={(uid, x, y) => patchPlaced(uid, { x, y })}
            onDropElement={(id, x, y) => addElement(id, x, y)}
            drawMode={tab === 'draw'} brush={brush} canvasRef={canvasRef} onHistoryChange={setCanUndo}
          />
        </section>

        <section aria-label={t('Design tools')} className="tool-col">
          <div className="tabs" role="tablist">
            {[['cake', 'Cake'], ['draw', 'Draw'], ['decorate', 'Decorate']].map(([key, label]) => (
              <button key={key} role="tab" aria-selected={tab === key}
                onClick={() => { setTab(key); if (key === 'draw') setSelected(null); }}>
                {t(label)}
              </button>
            ))}
          </div>
          {tab === 'cake' && <CakeOptions options={options} design={design} onChange={update} />}
          {tab === 'draw' && (
            <DrawTools brush={brush} setBrush={setBrush} canUndo={canUndo}
              onUndo={() => canvasRef.current.undo()} onClear={clearDrawing} />
          )}
          {tab === 'decorate' && (
            <DecoratePanel
              catalog={catalog} onAdd={addElement} selectedItem={selectedItem}
              onChangeSelected={(patch) => patchPlaced(selected, patch)}
              onDuplicate={duplicateSelected} onFront={bringToFront} onRemove={removeSelected}
            />
          )}
        </section>
      </div>

      <section className="special-instructions" aria-label={t('Private note for the baker')}>
        <h2>{t('Private note for the baker')}</h2>
        <p className="muted">{t('This note is only for the bakery team. It will not be drawn or printed on the cake.')}</p>
        <textarea
          rows={3}
          maxLength={500}
          value={design.special_instructions || ''}
          onChange={(e) => update({ special_instructions: e.target.value })}
          placeholder={t('Write any special requests here (optional).')}
          aria-label={t('Private note for the baker')}
        />
      </section>

      <div className="designer-bar">
        <label className="name-field">
          <span>{t('Cake name')}</span>
          <input value={tx(design.name)} maxLength={80} onChange={(e) => update({ name: e.target.value })} />
        </label>
        <div className="bar-price"><span>{t('Your price')}</span><strong>{money(price)}</strong></div>
        <div className="btn-row">
          <button type="button" className="btn btn-ghost" onClick={reset}>{t('Reset')}</button>
          <button type="button" className="btn btn-soft" disabled={busy} onClick={onSave}>{t('Save design')}</button>
          <button type="button" className="btn btn-primary" disabled={busy} onClick={onAddToCart}>{t('Add to cart')}</button>
        </div>
      </div>
    </main>
  );
}
