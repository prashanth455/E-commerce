import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [cart, setCart] = useState({
    items: [],
    summary: { item_count: 0, subtotal: 0, shipping_fee: 0, tax_amount: 0, total_amount: 0, free_shipping_threshold: 999 },
  });
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const isCustomer = isAuthenticated && user?.role === 'customer';

  const fetchCart = useCallback(async () => {
    if (!isCustomer) {
      setCart({
        items: [],
        summary: { item_count: 0, subtotal: 0, shipping_fee: 0, tax_amount: 0, total_amount: 0, free_shipping_threshold: 999 },
      });
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/cart');
      setCart({ items: res.data.items, summary: res.data.summary });
    } catch {
      // Keep prior state on transient error
    } finally {
      setLoading(false);
    }
  }, [isCustomer]);

  const fetchWishlist = useCallback(async () => {
    if (!isCustomer) {
      setWishlistIds([]);
      return;
    }
    try {
      const res = await api.get('/customer/wishlist');
      setWishlistIds(res.data.wishlist.map((w) => w.product_id));
    } catch {
      setWishlistIds([]);
    }
  }, [isCustomer]);

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [fetchCart, fetchWishlist]);

  const addToCart = async (productId, quantity = 1) => {
    const res = await api.post('/cart/items', { product_id: productId, quantity });
    setCart({ items: res.data.items, summary: res.data.summary });
    return res.data;
  };

  const updateCartItem = async (cartItemId, quantity) => {
    const res = await api.put(`/cart/items/${cartItemId}`, { quantity });
    setCart({ items: res.data.items, summary: res.data.summary });
    return res.data;
  };

  const removeCartItem = async (cartItemId) => {
    const res = await api.delete(`/cart/items/${cartItemId}`);
    setCart({ items: res.data.items, summary: res.data.summary });
    return res.data;
  };

  const clearCart = async () => {
    const res = await api.delete('/cart');
    setCart({ items: res.data.items, summary: res.data.summary });
  };

  const toggleWishlist = async (productId) => {
    const res = await api.post(`/customer/wishlist/${productId}`);
    setWishlistIds((prev) =>
      res.data.wishlisted ? [...new Set([...prev, productId])] : prev.filter((id) => id !== productId)
    );
    return res.data;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlistIds,
        cartCount: cart.summary.item_count,
        wishlistCount: wishlistIds.length,
        loading,
        fetchCart,
        fetchWishlist,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
