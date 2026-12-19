import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import CakeBase from '../cake/CakeBase';
import { useAuth } from '../context/AuthContext';

const SAMPLE = [
  { e: '🕯️', x: 0.5, y: 0.3, s: 1.4, r: 0 },
  { e: '🍓', x: 0.3, y: 0.62, s: 1.3, r: -15 },
  { e: '🍒', x: 0.7, y: 0.64, s: 1.2, r: 12 },
  { e: '🌸', x: 0.62, y: 0.46, s: 1, r: 20 },
  { e: '✨', x: 0.34, y: 0.4, s: 0.9, r: 0 },
];

function HeroCake() {
  return (
    <div className="stage hero-stage" aria-hidden="true">
      <CakeBase shape="round" flavor="vanilla" frosting="#FFC8DD" />
      <svg className="hero-scribble" viewBox="0 0 100 100">
        <path d="M28 56 q5 -12 10 0 t10 0 t10 0 t10 0" fill="none" stroke="#C2255C" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <div className="stage-elements inert">
        {SAMPLE.map((p, i) => (
          <span key={i} className="placed" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, '--s': p.s, '--r': `${p.r}deg` }}>{p.e}</span>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationStrategy, setRecommendationStrategy] = useState('popular');
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    Promise.all([api('/products/?featured=1'), api('/categories/')])
      .then(([p, c]) => { if (active) { setFeatured(p); setCategories(c); } })
      .catch((e) => { if (active) setError(e.message); });
    api('/recommendations/?limit=4')
      .then((data) => {
        if (active) {
          setRecommendations(data.results || []);
          setRecommendationStrategy(data.strategy || 'popular');
        }
      })
      .catch(() => { if (active) setRecommendations([]); });
    return () => { active = false; };
  }, [user?.id]);

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <h1>Draw it. Decorate it. We will bake it.</h1>
          <p>Design a cake in your browser: sketch on the frosting, place strawberries, candles and flowers, then order exactly what you see.</p>
          <div className="btn-row">
            <Link to="/designer" className="btn btn-primary btn-lg">Design your cake</Link>
            <Link to="/shop" className="btn btn-ghost btn-lg">Browse ready-made cakes</Link>
          </div>
        </div>
        <HeroCake />
      </section>

      <section className="page tight">
        <div className="how">
          <div><h3>Draw</h3><p>Pick a brush colour and size, and write or doodle straight onto the cake.</p></div>
          <div><h3>Decorate</h3><p>Drag fruit, candles, flowers and sprinkles into place, then resize and rotate them.</p></div>
          <div><h3>Order</h3><p>Save the design, add it to your cart and place your order.</p></div>
        </div>
      </section>

      <section className="page">
        <div className="section-head">
          <h2>Popular cakes</h2>
          <Link to="/shop">See all cakes</Link>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="grid">{featured.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      {recommendations.length > 0 && (
        <section className="page">
          <div className="section-head">
            <div>
              <h2>{user ? 'Picked for you' : 'Popular cakes to discover'}</h2>
              <p className="muted recommendation-subtitle">
                {user
                  ? (recommendationStrategy === 'popular'
                    ? 'Start exploring and rating cakes; your recommendations will become more personal as you shop.'
                    : 'Suggestions based on your interests, similar customers, and shop activity.')
                  : 'Sign in and explore cakes to unlock personalised recommendations.'}
              </p>
            </div>
            <span className="recommendation-method">{recommendationStrategy.replace('_', ' ')}</span>
          </div>
          <div className="grid">
            {recommendations.map((item) => (
              <ProductCard key={item.product.id} product={item.product} recommendationReason={item.reason} />
            ))}
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section className="page tight">
          <h2>Shop by category</h2>
          <div className="chips big">
            {categories.map((c) => <Link key={c.id} to={`/shop?category=${c.slug}`}>{c.name}</Link>)}
          </div>
        </section>
      )}
    </main>
  );
}
