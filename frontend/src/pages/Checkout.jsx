import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useI18n } from '../i18n/I18nContext';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refresh } = useCart();
  const { t, tx } = useI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: user.first_name || '', email: user.email || '', phone: '', address: '', delivery_date: '', notes: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const today = new Date().toISOString().slice(0, 10);

  if (cart.items.length === 0) {
    return <main className="page narrow"><h1>{t('Nothing to check out')}</h1><p>{t('Your cart is empty.')}</p><Link to="/shop" className="btn btn-soft">{t('Browse cakes')}</Link></main>;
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
      setError(t(err.message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page">
      <h1>{t('Checkout')}</h1>
      <div className="cart-layout">
        <form onSubmit={submit} className="form">
          <p className="notice">{t('This is a demo checkout. No payment is taken and nothing is shipped.')}</p>
          <label>{t('Full name')}<input required value={form.full_name} onChange={set('full_name')} autoComplete="name" /></label>
          <div className="two">
            <label>{t('Email')}<input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
            <label>{t('Phone')}<input required value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
          </div>
          <label>{t('Delivery address')}<input required value={form.address} onChange={set('address')} autoComplete="street-address" /></label>
          <label>{t('Delivery date (optional)')}<input type="date" min={today} value={form.delivery_date} onChange={set('delivery_date')} /></label>
          <label>{t('Notes for the baker (optional)')}<textarea rows="3" maxLength={500} value={form.notes} onChange={set('notes')} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? t('Placing order…') : t('Place demo order ({total})', { total: money(cart.total) })}</button>
        </form>
        <aside className="summary">
          <h2>{t('Your order')}</h2>
          <ul className="mini-lines">
            {cart.items.map((i) => (
              <li key={i.id}><img src={i.image} alt="" /><span>{i.quantity} × {tx(i.name)}</span><span>{money(i.line_total)}</span></li>
            ))}
          </ul>
          <div className="sum-row total"><span>{t('Total')}</span><span>{money(cart.total)}</span></div>
        </aside>
      </div>
    </main>
  );
}
