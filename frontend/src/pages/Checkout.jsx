import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refresh } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: user.first_name || '', email: user.email || '', phone: '', address: '', delivery_date: '', notes: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const today = new Date().toISOString().slice(0, 10);

  if (cart.items.length === 0) {
    return <main className="page narrow"><h1>Nothing to check out</h1><p>Your cart is empty.</p><Link to="/shop" className="btn btn-soft">Browse cakes</Link></main>;
  }

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const order = await api('/orders/checkout/', { method: 'POST', body: { ...form, delivery_date: form.delivery_date || null } });
      await refresh();
      navigate(`/orders/${order.id}`, { state: { placed: true }, replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page">
      <h1>Checkout</h1>
      <div className="cart-layout">
        <form onSubmit={submit} className="form">
          <p className="notice">This is a demo checkout. No payment is taken and nothing is shipped.</p>
          <label>Full name<input required value={form.full_name} onChange={set('full_name')} autoComplete="name" /></label>
          <div className="two">
            <label>Email<input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
            <label>Phone<input required value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
          </div>
          <label>Delivery address<input required value={form.address} onChange={set('address')} autoComplete="street-address" /></label>
          <label>Delivery date (optional)<input type="date" min={today} value={form.delivery_date} onChange={set('delivery_date')} /></label>
          <label>Notes for the baker (optional)<textarea rows="3" maxLength={500} value={form.notes} onChange={set('notes')} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Placing order…' : `Place demo order (${money(cart.total)})`}</button>
        </form>
        <aside className="summary">
          <h2>Your order</h2>
          <ul className="mini-lines">
            {cart.items.map((i) => (
              <li key={i.id}><img src={i.image} alt="" /><span>{i.quantity} × {i.name}</span><span>{money(i.line_total)}</span></li>
            ))}
          </ul>
          <div className="sum-row total"><span>Total</span><span>{money(cart.total)}</span></div>
        </aside>
      </div>
    </main>
  );
}
