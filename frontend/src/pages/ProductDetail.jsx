import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, money } from '../api';
import ProductCard, { useAddToCart } from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProductDetail() {
  const { id } = useParams();
  const add = useAddToCart();
  const { user } = useAuth();
  const toast = useToast();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState({ average_rating: null, rating_count: 0, my_rating: null });
  const [similar, setSimilar] = useState([]);
  const [savingRating, setSavingRating] = useState(false);

  useEffect(() => {
    let active = true;
    setProduct(null);
    setError('');
    api(`/products/${id}/`).then((data) => { if (active) setProduct(data); })
      .catch((e) => { if (active) setError(e.status === 404 ? 'We could not find that cake.' : e.message); });
    api(`/recommendations/similar/${id}/?limit=4`)
      .then((data) => { if (active) setSimilar(data.results || []); })
      .catch(() => {});
    return () => { active = false; };
  }, [id]);


  useEffect(() => {
    let active = true;
    api(`/recommendations/ratings/?product_id=${id}`)
      .then((data) => { if (active) setRating(data); })
      .catch(() => {});
    return () => { active = false; };
  }, [id, user?.id]);

  useEffect(() => {
    if (!user || !product) return;
    api('/recommendations/events/', {
      method: 'POST', body: { product_id: product.id, event_type: 'view' },
    }).catch(() => {});
  }, [id, user?.id, product?.id]);

  const submitRating = async (score) => {
    if (!user) {
      toast('Log in to rate this cake.', 'error');
      return;
    }
    setSavingRating(true);
    try {
      await api('/recommendations/ratings/', { method: 'POST', body: { product_id: product.id, score } });
      const updated = await api(`/recommendations/ratings/?product_id=${product.id}`);
      setRating(updated);
      toast('Your rating has been saved.');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setSavingRating(false);
    }
  };

  if (error) return <main className="page"><p className="error">{error}</p><Link to="/shop">Back to the shop</Link></main>;
  if (!product) return <main className="page"><p className="muted">Loading…</p></main>;

  return (
    <main className="page detail">
      <img className="detail-img" src={product.image} alt={product.name} />
      <div className="detail-info">
        <Link to={`/shop?category=${product.category.slug}`} className="muted">{product.category.name}</Link>
        <h1>{product.name}</h1>
        <p className="price">{money(product.price)}</p>
        <p>{product.description}</p>
        <div className="qty-row">
          <div className="stepper" role="group" aria-label="Quantity">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Fewer">−</button>
            <span>{qty}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="More">+</button>
          </div>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => add(product, qty)}>Add to cart</button>
        </div>
        <p className="hint">Want something personal? <Link to="/designer">Design your own cake</Link>.</p>
        <section className="rating-panel" aria-labelledby="rating-title">
          <div className="rating-summary">
            <h3 id="rating-title">Customer rating</h3>
            <span>{rating.average_rating !== null ? `${rating.average_rating} / 5` : 'Not rated yet'}</span>
            <small>{rating.rating_count} rating{rating.rating_count === 1 ? '' : 's'}</small>
          </div>
          <p className="hint">How would you rate this cake?</p>
          <div className="rating-stars" role="group" aria-label="Rate this cake from 1 to 5 stars">
            {[1, 2, 3, 4, 5].map((score) => (
              <button
                key={score}
                type="button"
                className={score <= (rating.my_rating || 0) ? 'star-btn selected' : 'star-btn'}
                onClick={() => submitRating(score)}
                disabled={savingRating}
                aria-label={`${score} out of 5 stars`}
                aria-pressed={rating.my_rating === score}
              >★</button>
            ))}
          </div>
          <small className="muted">{user ? (rating.my_rating ? `Your rating: ${rating.my_rating}/5` : 'Your rating helps improve recommendations.') : 'Log in to leave a rating.'}</small>
        </section>
      </div>
      {similar.length > 0 && (
        <section className="page related-products">
          <div className="section-head"><h2>Similar cakes</h2></div>
          <div className="grid">
            {similar.map((item) => <ProductCard key={item.product.id} product={item.product} />)}
          </div>
        </section>
      )}
    </main>
  );
}
