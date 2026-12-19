import { useState } from 'react';
import { money } from '../api';
import { BRUSH_COLORS, FLAVOR_COLORS, FROSTINGS } from './geometry';

// "Cake" tab: shape, size, flavour and frosting colour.
export function CakeOptions({ options, design, onChange }) {
  if (!options) return <p className="muted">Loading options…</p>;
  return (
    <div className="panel-stack">
      <fieldset>
        <legend>Shape</legend>
        <div className="seg">
          {options.shapes.map((s) => (
            <button key={s.value} type="button" aria-pressed={design.shape === s.value} onClick={() => onChange({ shape: s.value })}>
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Size</legend>
        <div className="seg">
          {options.sizes.map((s) => (
            <button key={s.value} type="button" aria-pressed={design.size === s.value} onClick={() => onChange({ size: s.value })}>
              {s.label}<small>{money(s.price)}</small>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Flavour</legend>
        <div className="seg seg-wrap">
          {options.flavors.map((f) => (
            <button key={f.value} type="button" aria-pressed={design.flavor === f.value} onClick={() => onChange({ flavor: f.value })}>
              <i className="dot" style={{ background: FLAVOR_COLORS[f.value] }} />
              {f.label}{Number(f.extra) > 0 && <small>+{money(f.extra)}</small>}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Frosting colour</legend>
        <div className="swatches">
          {FROSTINGS.map((f) => (
            <button
              key={f.value} type="button" title={f.name} aria-label={f.name}
              aria-pressed={design.frosting === f.value}
              className="swatch" style={{ background: f.value }}
              onClick={() => onChange({ frosting: f.value })}
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}

// "Draw" tab: brush colour, size, eraser, undo and clear.
export function DrawTools({ brush, setBrush, canUndo, onUndo, onClear }) {
  return (
    <div className="panel-stack">
      <p className="hint">Draw straight onto the frosting with your mouse or finger.</p>
      <fieldset>
        <legend>Brush colour</legend>
        <div className="swatches">
          {BRUSH_COLORS.map((c) => (
            <button
              key={c} type="button" aria-label={`Brush colour ${c}`}
              aria-pressed={!brush.erase && brush.color.toLowerCase() === c.toLowerCase()}
              className="swatch" style={{ background: c }}
              onClick={() => setBrush({ ...brush, color: c, erase: false })}
            />
          ))}
          <label className="swatch custom" title="Pick any colour">
            <input type="color" value={brush.color} onChange={(e) => setBrush({ ...brush, color: e.target.value, erase: false })} />
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Brush size: {brush.size}</legend>
        <div className="size-row">
          <input type="range" min="2" max="40" value={brush.size} onChange={(e) => setBrush({ ...brush, size: Number(e.target.value) })} />
          <span className="size-dot" style={{ width: brush.size, height: brush.size, background: brush.erase ? '#fff' : brush.color }} />
        </div>
      </fieldset>
      <div className="btn-row">
        <button type="button" className="btn btn-soft" aria-pressed={brush.erase} onClick={() => setBrush({ ...brush, erase: !brush.erase })}>
          {brush.erase ? 'Eraser on' : 'Eraser'}
        </button>
        <button type="button" className="btn btn-soft" disabled={!canUndo} onClick={onUndo}>Undo</button>
        <button type="button" className="btn btn-soft" onClick={onClear}>Clear drawing</button>
      </div>
    </div>
  );
}

const GROUPS = [['all', 'All'], ['fruit', 'Fruit'], ['candle', 'Candles'], ['chocolate', 'Sweets'], ['flower', 'Flowers'], ['party', 'Party'], ['other', 'More']];

// "Decorate" tab: browse decorations, click or drag them onto the cake, then adjust the selected one.
export function DecoratePanel({ catalog, onAdd, selectedItem, onChangeSelected, onDuplicate, onFront, onRemove }) {
  const [group, setGroup] = useState('all');
  const shown = group === 'all' ? catalog : catalog.filter((e) => e.category === group);
  return (
    <div className="panel-stack">
      <div className="chips">
        {GROUPS.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={group === value} onClick={() => setGroup(value)}>{label}</button>
        ))}
      </div>
      <div className="palette">
        {shown.map((e) => (
          <button
            key={e.id} type="button" draggable
            title={`${e.name} (+${money(e.price)})`} aria-label={`Add ${e.name}`}
            onDragStart={(ev) => ev.dataTransfer.setData('text/element', String(e.id))}
            onClick={() => onAdd(e.id)}
          >
            {e.emoji}
          </button>
        ))}
      </div>
      <p className="hint">Click a decoration or drag it onto the cake.</p>

      {selectedItem ? (
        <div className="selected-box">
          <div className="selected-title"><span>{selectedItem.emoji}</span> Selected decoration</div>
          <label>Size
            <input type="range" min="0.4" max="3" step="0.05" value={selectedItem.scale}
              onChange={(e) => onChangeSelected({ scale: Number(e.target.value) })} />
          </label>
          <label>Rotation
            <input type="range" min="-180" max="180" step="1" value={selectedItem.rotation}
              onChange={(e) => onChangeSelected({ rotation: Number(e.target.value) })} />
          </label>
          <div className="btn-row">
            <button type="button" className="btn btn-soft" onClick={onDuplicate}>Duplicate</button>
            <button type="button" className="btn btn-soft" onClick={onFront}>Bring to front</button>
            <button type="button" className="btn btn-danger" onClick={onRemove}>Remove</button>
          </div>
        </div>
      ) : (
        <p className="muted">Select a decoration on the cake to move, resize, rotate or remove it.</p>
      )}
    </div>
  );
}
