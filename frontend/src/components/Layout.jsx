import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const link = ({ isActive }) => (isActive ? 'active' : undefined);

  return (
    <>
      <header className="site-header">
        <div className="bar">
          <Link to="/" className="brand">Sugar &amp; Sketch</Link>
          <nav aria-label="Main">
            <NavLink to="/shop" className={link}>Shop</NavLink>
            <NavLink to="/designer" className="nav-designer">Design a cake</NavLink>
            {user && <NavLink to="/designs" className={link}>My designs</NavLink>}
            {user && <NavLink to="/orders" className={link}>Orders</NavLink>}
          </nav>
          <div className="account">
            {user?.is_staff && <a href="/admin/" target="_blank" rel="noreferrer">Admin</a>}
            {user ? (
              <button type="button" className="linkish" onClick={async () => { await logout(); navigate('/'); }}>
                Log out ({user.username})
              </button>
            ) : (
              <>
                <NavLink to="/login" className={link}>Log in</NavLink>
                <NavLink to="/register" className={link}>Sign up</NavLink>
              </>
            )}
            <NavLink to="/cart" className="cart-link" aria-label={`Cart, ${cart.count} items`}>
              Cart{cart.count > 0 && <span className="badge">{cart.count}</span>}
            </NavLink>
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="site-footer">
        <p>Sugar &amp; Sketch is a university demo project. Orders are simulated and no payment is taken.</p>
      </footer>
    </>
  );
}
