import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useI18n } from '../i18n/I18nContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { language, t, toggleLanguage } = useI18n();
  const navigate = useNavigate();
  const link = ({ isActive }) => (isActive ? 'active' : undefined);

  return (
    <>
      <header className="site-header">
        <div className="bar">
          <Link to="/" className="brand">Sugar &amp; Sketch</Link>
          <nav aria-label={t('Main navigation')}>
            <NavLink to="/shop" className={link}>{t('Shop')}</NavLink>
            <NavLink to="/designer" className="nav-designer">{t('Design a cake')}</NavLink>
            {user && <NavLink to="/designs" className={link}>{t('My designs')}</NavLink>}
            {user && <NavLink to="/orders" className={link}>{t('Orders')}</NavLink>}
          </nav>
          <div className="account">
            {user?.is_staff && <a href="/admin/" target="_blank" rel="noreferrer">{t('Admin')}</a>}
            {user ? (
              <button type="button" className="linkish" onClick={async () => { await logout(); navigate('/'); }}>
                {t('Log out')} ({user.username})
              </button>
            ) : (
              <>
                <NavLink to="/login" className={link}>{t('Log in')}</NavLink>
                <NavLink to="/register" className={link}>{t('Sign up')}</NavLink>
              </>
            )}
            <NavLink to="/cart" className="cart-link" aria-label={t('Cart, {count} items', { count: cart.count })}>
              {t('Cart')}{cart.count > 0 && <span className="badge">{cart.count}</span>}
            </NavLink>
            <button type="button" className="language-switch" onClick={toggleLanguage} aria-label={language === 'fa' ? 'Switch language to English' : 'تغییر زبان به فارسی'}>
              {language === 'fa' ? 'English' : 'فارسی'}
            </button>
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="site-footer">
        <p>{t('Sugar & Sketch is a university demo project. Orders are simulated and no payment is taken.')}</p>
      </footer>
    </>
  );
}
