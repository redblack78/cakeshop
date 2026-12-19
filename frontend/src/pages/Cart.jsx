import { Link } from 'react-router-dom';
import { money } from '../api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n/I18nContext';

export default function Cart() {
  const { cart, setQuantity, remove } = useCart();
  const toast = useToast();
  const { t, tx } = useI18n();
  const attempt = (fn) => fn().catch((e) => toast(t(e.message), 'error'));

  if (cart.items.length === 0) {
    return (
      <main className="page narrow">
        <h1>{t('Your cart is empty')}</h1>
        <p>{t('Pick a ready-made cake or design your own.')}</p>
        <div className="btn-row">
          <Link to="/shop" className="btn btn-soft">{t('Browse cakes')}</Link>
          <Link to="/designer" className="btn btn-primary">{t('Design a cake')}</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <h1>{t('Your cart')}</h1>
      <div className="cart-layout">
        <ul className="lines">
          {cart.items.map((item) => (
            <li key={item.id} className="line">
              <img src={item.image} alt="" />
              <div className="line-main">
                <h3>{tx(item.name)}</h3>
                <p className="muted">{money(item.unit_price)} {t('each')}{item.kind === 'design' && <> · <Link to={`/designer?design=${item.design}`}>{t('Edit design')}</Link></>}</p>
                <div className="stepper" role="group" aria-label={t('Quantity of {name}', { name: tx(item.name) })}>
                  <button type="button" disabled={item.quantity <= 1} onClick={() => attempt(() => setQuantity(item.id, item.quantity - 1))} aria-label={t('Fewer')}>−</button>
                  <span>{item.quantity}</span>
                  <button type="button" disabled={item.quantity >= 20} onClick={() => attempt(() => setQuantity(item.id, item.quantity + 1))} aria-label={t('More')}>+</button>
                </div>
              </div>
              <div className="line-end">
                <strong>{money(item.line_total)}</strong>
                <button type="button" className="linkish" onClick={() => attempt(() => remove(item.id))}>{t('Remove')}</button>
              </div>
            </li>
          ))}
        </ul>
        <aside className="summary">
          <h2>{t('Summary')}</h2>
          <div className="sum-row"><span>{t('Items')}</span><span>{cart.count}</span></div>
          <div className="sum-row total"><span>{t('Total')}</span><span>{money(cart.total)}</span></div>
          <Link to="/checkout" className="btn btn-primary btn-lg block">{t('Go to checkout')}</Link>
          <Link to="/shop" className="linkish center">{t('Keep shopping')}</Link>
        </aside>
      </div>
    </main>
  );
}
