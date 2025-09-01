import React, { createContext, useState } from 'react';
export const StoreContext = createContext();

export function StoreProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);

  const addToCart = (product) => {
    setCartItems(prev => {
      const found = prev.find(p => p.id === product.id);
      if(found) return prev.map(p => p.id===product.id ? {...p, qty: p.qty+1} : p);
      return [...prev, {...product, qty:1}];
    });
  };

  const updateCartQty = (id, qty) => {
    setCartItems(prev => prev.map(p => p.id===id ? {...p, qty: Math.max(1, qty)} : p));
  };

  const removeFromCart = (id) => setCartItems(prev => prev.filter(p => p.id!==id));

  const addToWishlist = (product) => {
    setWishlistItems(prev => prev.find(p=>p.id===product.id) ? prev : [...prev, product]);
  };

  const removeFromWishlist = (id) => setWishlistItems(prev => prev.filter(p => p.id!==id));

  const moveWishlistToCart = (id) => {
    const item = wishlistItems.find(p=>p.id===id);
    if(!item) return;
    addToCart(item);
    removeFromWishlist(id);
  };

  return (
    <StoreContext.Provider value={{
      cartItems, wishlistItems, addToCart, updateCartQty, removeFromCart,
      addToWishlist, removeFromWishlist, moveWishlistToCart
    }}>
      {children}
    </StoreContext.Provider>
  );
}
