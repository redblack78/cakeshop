import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api, money } from '../api';

const date = (iso) => new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
const Status = ({ order }) => <span className={`status status-${order.status}`}>{order.status_label}</span>;

export function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/orders/').then(setOrders).catch((e) => setError(e.message)); }, []);

  return (
    <main className="page narrow-lg">
      <h1>Your orders</h1>
      {error && <p className="error">{error}</p>}
      {orders === null && !error && <p className="muted">Loading…</p>}
      {orders?.length === 0 && <p className="empty">No orders yet. <Link to="/shop">Find a cake</Link> or <Link to="/designer">design one</Link>.</p>}
      <ul className="order-list">
        {orders?.map((o) => (
          <li key={o.id}>
            <Link to={`/orders/${o.id}`}>
              <div><strong>Order #{o.id}</strong><span className="muted">{date(o.created_at)} · {o.items.reduce((n, i) => n + i.quantity, 0)} items</span></div>
              <Status order={o} />
              <strong>{money(o.total)}</strong>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api(`/orders/${id}/`).then(setOrder).catch((e) => setError(e.status === 404 ? 'We could not find that order.' : e.message)); }, [id]);

  if (error) return <main className="page"><p className="error">{error}</p><Link to="/orders">Back to orders</Link></main>;
  if (!order) return <main className="page"><p className="muted">Loading…</p></main>;

  return (
    <main className="page narrow-lg">
      {state?.placed && (
        <div className="confirm">
          <h1>Thank you, your order is in!</h1>
          <p>Order #{order.id} was placed as a demo. The bakery can update its status from the admin panel.</p>
        </div>
      )}
      {!state?.placed && <h1>Order #{order.id}</h1>}
      <p className="meta-row"><Status order={order} /> <span className="muted">Placed {date(order.created_at)}</span></p>
      <ul className="lines">
        {order.items.map((i) => (
          <li key={i.id} className="line">
            {i.preview_image ? <img src={i.preview_image} alt="" /> : <span className="img-blank" />}
            <div className="line-main"><h3>{i.name}</h3><p className="muted">{i.quantity} × {money(i.unit_price)}</p></div>
            <div className="line-end"><strong>{money(i.line_total)}</strong></div>
          </li>
        ))}
      </ul>
      <div className="sum-row total wide"><span>Total</span><span>{money(order.total)}</span></div>
      <dl className="details">
        <dt>Name</dt><dd>{order.full_name}</dd>
        <dt>Contact</dt><dd>{order.email}, {order.phone}</dd>
        <dt>Address</dt><dd>{order.address}</dd>
        {order.delivery_date && <><dt>Delivery date</dt><dd>{order.delivery_date}</dd></>}
        {order.notes && <><dt>Notes</dt><dd>{order.notes}</dd></>}
      </dl>
      <Link to="/orders">All orders</Link>
    </main>
  );
}
