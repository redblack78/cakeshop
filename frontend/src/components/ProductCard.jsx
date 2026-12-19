import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n/I18nContext';

// Shared by every page that needs to add a product: sends guests to log in first.
export function useAddToCart() {
  const { user } = useAuth();
  const { addProduct } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { t, tx } = useI18n();
  return async (product, quantity = 1) => {
    if (!user) {
      toast(t('Log in to add cakes to your cart.'), 'error');
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    try {
      await addProduct(product.id, quantity);
      // Record the add-to-cart signal for the recommendation engine.
      api('/recommendations/events/', { method: 'POST', body: { product_id: product.id, event_type: 'add_to_cart' } }).catch(() => {});
      toast(`${tx(product.name)} ${t('added to your cart.')}`);
    } catch (e) {
      toast(t(e.message), 'error');
    }
  };
}

export default function ProductCard({ product, recommendationReason = '' }) {
  const add = useAddToCart();
  const { t, tx } = useI18n();
  return (
    <article className="product">
      <Link to={`/shop/${product.id}`} className="product-img">
        <img src={product.image} alt={tx(product.name)} loading="lazy" />
      </Link>
      <div className="product-body">
        <h3><Link to={`/shop/${product.id}`}>{tx(product.name)}</Link></h3>
        <p className="muted">{tx(product.category.name)}</p>
        {recommendationReason && <p className="recommendation-reason">{tx(recommendationReason)}</p>}
        <div className="product-foot">
          <strong>{money(product.price)}</strong>
          <button type="button" className="btn btn-soft" onClick={() => add(product)}>{t('Add to cart')}</button>
        </div>
      </div>
    </article>
  );
}
