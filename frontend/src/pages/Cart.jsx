import { Link } from 'react-router-dom';
import { money } from '../api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function Cart() {
  const { cart, setQuantity, remove } = useCart();
  const toast = useToast();
  const attempt = (fn) => fn().catch((e) => toast(e.message, 'error'));

  if (cart.items.length === 0) {
    return (
      <main className="page narrow">
        <h1>Your cart is empty</h1>
        <p>Pick a ready-made cake or design your own.</p>
        <div className="btn-row">
          <Link to="/shop" className="btn btn-soft">Browse cakes</Link>
          <Link to="/designer" className="btn btn-primary">Design a cake</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <h1>Your cart</h1>
      <div className="cart-layout">
        <ul className="lines">
          {cart.items.map((item) => (
            <li key={item.id} className="line">
              <img src={item.image} alt="" />
              <div className="line-main">
                <h3>{item.name}</h3>
                <p className="muted">{money(item.unit_price)} each{item.kind === 'design' && <> · <Link to={`/designer?design=${item.design}`}>Edit design</Link></>}</p>
                <div className="stepper" role="group" aria-label={`Quantity of ${item.name}`}>
                  <button type="button" disabled={item.quantity <= 1} onClick={() => attempt(() => setQuantity(item.id, item.quantity - 1))} aria-label="Fewer">−</button>
                  <span>{item.quantity}</span>
                  <button type="button" disabled={item.quantity >= 20} onClick={() => attempt(() => setQuantity(item.id, item.quantity + 1))} aria-label="More">+</button>
                </div>
              </div>
              <div className="line-end">
                <strong>{money(item.line_total)}</strong>
                <button type="button" className="linkish" onClick={() => attempt(() => remove(item.id))}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
        <aside className="summary">
          <h2>Summary</h2>
          <div className="sum-row"><span>Items</span><span>{cart.count}</span></div>
          <div className="sum-row total"><span>Total</span><span>{money(cart.total)}</span></div>
          <Link to="/checkout" className="btn btn-primary btn-lg block">Go to checkout</Link>
          <Link to="/shop" className="linkish center">Keep shopping</Link>
        </aside>
      </div>
    </main>
  );
}
