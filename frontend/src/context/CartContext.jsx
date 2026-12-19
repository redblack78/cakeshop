import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const EMPTY = { items: [], total: '0.00', count: 0 };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY);

  const refresh = useCallback(async () => {
    setCart(user ? await api('/cart/') : EMPTY);
  }, [user]);

  useEffect(() => { refresh().catch(() => setCart(EMPTY)); }, [refresh]);

  // Every cart call returns the whole updated cart, so we just store it.
  const run = async (path, options) => setCart(await api(path, options));

  const value = {
    cart,
    refresh,
    addProduct: (product, quantity = 1) => run('/cart/items/', { method: 'POST', body: { product, quantity } }),
    addDesign: (design) => run('/cart/items/', { method: 'POST', body: { design } }),
    setQuantity: (id, quantity) => run(`/cart/items/${id}/`, { method: 'PATCH', body: { quantity } }),
    remove: (id) => run(`/cart/items/${id}/`, { method: 'DELETE' }),
  };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
