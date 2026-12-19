import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function MyDesigns() {
  const [designs, setDesigns] = useState(null);
  const [error, setError] = useState('');
  const { addDesign } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => { api('/designs/').then(setDesigns).catch((e) => setError(e.message)); }, []);

  const remove = async (d) => {
    if (!window.confirm(`Delete "${d.name}"? It will also leave your cart.`)) return;
    try {
      await api(`/designs/${d.id}/`, { method: 'DELETE' });
      setDesigns((list) => list.filter((x) => x.id !== d.id));
    } catch (e) { toast(e.message, 'error'); }
  };
  const order = async (d) => {
    try { await addDesign(d.id); toast('Added to your cart.'); navigate('/cart'); } catch (e) { toast(e.message, 'error'); }
  };

  return (
    <main className="page">
      <header className="page-head"><h1>My designs</h1></header>
      {error && <p className="error">{error}</p>}
      {designs === null && !error && <p className="muted">Loading…</p>}
      {designs?.length === 0 && <p className="empty">You have not saved a design yet. <Link to="/designer">Open the cake designer</Link>.</p>}
      <div className="grid">
        {designs?.map((d) => (
          <article key={d.id} className="product">
            <Link to={`/designer?design=${d.id}`} className="product-img">
              {d.preview_image ? <img src={d.preview_image} alt={d.name} /> : <span className="img-blank" />}
            </Link>
            <div className="product-body">
              <h3>{d.name}</h3>
              <p className="muted">{d.size}, {d.flavor.replace('_', ' ')}, {d.shape}</p>
              <div className="product-foot"><strong>{money(d.price)}</strong></div>
              <div className="btn-row">
                <Link className="btn btn-soft" to={`/designer?design=${d.id}`}>Edit</Link>
                <button type="button" className="btn btn-primary" onClick={() => order(d)}>Add to cart</button>
                <button type="button" className="btn btn-ghost" onClick={() => remove(d)}>Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
