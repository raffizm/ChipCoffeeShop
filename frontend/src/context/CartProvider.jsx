
import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { CartContext } from './CartContext';

const STORAGE_KEY = 'chipshop_cart';

const getInitialCart = () => {
  try {
    const savedCart = localStorage.getItem(STORAGE_KEY);
    return savedCart ? JSON.parse(savedCart) : [];
  } catch (error) {
    console.error('Failed to load cart:', error);
    return [];
  }
};

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(getInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cartItems)
      );
    } catch (error) {
      console.error('Failed to save cart:', error);
    }
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    if (!product || Number(product.stock) <= 0) return;

    const productId = String(product.id);

    const requestedQuantity = Math.max(
      1,
      Math.floor(Number(quantity) || 1)
    );

    setCartItems((prevItems) => {
      const existingItem = prevItems.find(
        (item) => String(item.id) === productId
      );

      if (existingItem) {
        return prevItems.map((item) => {
          if (String(item.id) !== productId) return item;

          return {
            ...item,
            quantity: Math.min(
              item.quantity + requestedQuantity,
              Number(product.stock)
            ),
          };
        });
      }

      return [
        ...prevItems,
        {
          ...product,
          quantity: Math.min(
            requestedQuantity,
            Number(product.stock)
          ),
        },
      ];
    });
  };

  const updateQuantity = (productId, quantity) => {
    const newQuantity = Math.floor(Number(quantity));

    if (!Number.isFinite(newQuantity) || newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (String(item.id) !== String(productId)) return item;

        return {
          ...item,
          quantity: Math.min(
            newQuantity,
            Number(item.stock)
          ),
        };
      })
    );
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) =>
      prevItems.filter(
        (item) => String(item.id) !== String(productId)
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = useMemo(() => {
    return cartItems.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }, [cartItems]);

  const cartTotal = useMemo(() => {
    return cartItems.reduce(
      (total, item) =>
        total + Number(item.price) * item.quantity,
      0
    );
  }, [cartItems]);

  const value = {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}
