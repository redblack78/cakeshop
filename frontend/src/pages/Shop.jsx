import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import { useI18n } from '../i18n/I18nContext';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const search = params.get('search') || '';
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState(search);
  const { t, tx, toSearch } = useI18n();

  useEffect(() => { api('/categories/').then(setCategories).catch((e) => setError(e.message)); }, []);

  useEffect(() => {
    const q = new URLSearchParams();
    if (category) q.set('category', category);
    if (search) q.set('search', toSearch(search));
    setProducts(null);
    api(`/products/?${q}`).then(setProducts).catch((e) => setError(e.message));
  }, [category, search, toSearch]);

  const setFilter = (next) => {
    const merged = { category, search, ...next };
    setParams(Object.fromEntries(Object.entries(merged).filter(([, v]) => v)));
  };

  return (
    <main className="page">
      <header className="page-head"><h1>{t('Our cakes')}</h1></header>
      <div className="shop-tools">
        <div className="chips">
          <button type="button" aria-pressed={!category} onClick={() => setFilter({ category: '' })}>{t('All')}</button>
          {categories.map((c) => (
            <button key={c.id} type="button" aria-pressed={category === c.slug} onClick={() => setFilter({ category: c.slug })}>{tx(c.name)}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setFilter({ search: text.trim() }); }} className="search">
          <input type="search" placeholder={t('Search cakes')} aria-label={t('Search cakes')} value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-soft" type="submit">{t('Search')}</button>
        </form>
      </div>
      {error && <p className="error">{t(error)}</p>}
      {products === null && !error && <p className="muted">{t('Loading cakes…')}</p>}
      {products?.length === 0 && <p className="empty">{t('No cakes match that. Try another category or clear the search.')}</p>}
      <div className="grid">{products?.map((p) => <ProductCard key={p.id} product={p} />)}</div>
    </main>
  );
}
