import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api, money } from '../api';
import { useI18n } from '../i18n/I18nContext';

const Status = ({ order }) => {
  const { tx } = useI18n();
  return <span className={`status status-${order.status}`}>{tx(order.status_label)}</span>;
};

export function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const { t, language } = useI18n();
  useEffect(() => { api('/orders/').then(setOrders).catch((e) => setError(e.message)); }, []);
  const date = (iso) => new Date(iso).toLocaleDateString(language === 'fa' ? 'fa-IR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <main className="page narrow-lg">
      <h1>{t('Your orders')}</h1>
      {error && <p className="error">{t(error)}</p>}
      {orders === null && !error && <p className="muted">{t('Loading…')}</p>}
      {orders?.length === 0 && <p className="empty">{t('No orders yet.')} <Link to="/shop">{t('Find a cake')}</Link> {t('or')} <Link to="/designer">{t('design one')}</Link>.</p>}
      <ul className="order-list">
        {orders?.map((o) => (
          <li key={o.id}>
            <Link to={`/orders/${o.id}`}>
              <div><strong>{t('Order')} #{o.id}</strong><span className="muted">{date(o.created_at)} · {o.items.reduce((n, i) => n + i.quantity, 0)} {t('items')}</span></div>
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
  const { t, language, tx } = useI18n();
  useEffect(() => { api(`/orders/${id}/`).then(setOrder).catch((e) => setError(e.status === 404 ? 'We could not find that order.' : e.message)); }, [id]);
  const date = (iso) => new Date(iso).toLocaleDateString(language === 'fa' ? 'fa-IR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  if (error) return <main className="page"><p className="error">{t(error)}</p><Link to="/orders">{t('Back to orders')}</Link></main>;
  if (!order) return <main className="page"><p className="muted">{t('Loading…')}</p></main>;

  return (
    <main className="page narrow-lg">
      {state?.placed && (
        <div className="confirm">
          <h1>{t('Thank you, your order is in!')}</h1>
          <p>{t('Order #{id} was placed as a demo. The bakery can update its status from the admin panel.', { id: order.id })}</p>
        </div>
      )}
      {!state?.placed && <h1>{t('Order')} #{order.id}</h1>}
      <p className="meta-row"><Status order={order} /> <span className="muted">{t('Placed {date}', { date: date(order.created_at) })}</span></p>
      <ul className="lines">
        {order.items.map((i) => (
          <li key={i.id} className="line">
            {i.preview_image ? <img src={i.preview_image} alt="" /> : <span className="img-blank" />}
            <div className="line-main">
              <h3>{tx(i.name)}</h3>
              <p className="muted">{i.quantity} × {money(i.unit_price)}</p>
              {i.special_instructions && <p className="muted"><strong>{t('Baker note')}:</strong> {i.special_instructions}</p>}
            </div>
            <div className="line-end"><strong>{money(i.line_total)}</strong></div>
          </li>
        ))}
      </ul>
      <div className="sum-row total wide"><span>{t('Total')}</span><span>{money(order.total)}</span></div>
      <dl className="details">
        <dt>{t('Name')}</dt><dd>{order.full_name}</dd>
        <dt>{t('Contact')}</dt><dd>{order.email}, {order.phone}</dd>
        <dt>{t('Address')}</dt><dd>{order.address}</dd>
        {order.delivery_date && <><dt>{t('Delivery date')}</dt><dd>{date(order.delivery_date)}</dd></>}
        {order.notes && <><dt>{t('Notes')}</dt><dd>{order.notes}</dd></>}
      </dl>
      <Link to="/orders">{t('All orders')}</Link>
    </main>
  );
}
