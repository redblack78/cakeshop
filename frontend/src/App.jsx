import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Designer from './pages/Designer';
import Home from './pages/Home';
import { Login, Register } from './pages/AuthPages';
import MyDesigns from './pages/MyDesigns';
import { OrderDetail, Orders } from './pages/Orders';
import ProductDetail from './pages/ProductDetail';
import Shop from './pages/Shop';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="shop/:id" element={<ProductDetail />} />
        <Route path="designer" element={<Designer />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="designs" element={<ProtectedRoute><MyDesigns /></ProtectedRoute>} />
        <Route path="orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="orders/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
        <Route path="*" element={<main className="page"><h1>Page not found</h1><p>Try the <a href="/shop">shop</a> instead.</p></main>} />
      </Route>
    </Routes>
  );
}
