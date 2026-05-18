import { createContext, useState, useEffect, useContext } from "react";
import { AuthContext } from "./AuthContext";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const storageKey = user ? `cart_${user.id}` : "cart_guest";

  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem(storageKey);
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    const savedCart = localStorage.getItem(storageKey);
    setCart(savedCart ? JSON.parse(savedCart) : []);
  }, [storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  }, [cart, storageKey]);

  const addToCart = (product, quantity = 1, customDesignImage = null) => {
    setCart((prevCart) => {
      // If it has a custom design, treat it as a unique item
      if (customDesignImage) {
        return [...prevCart, { ...product, quantity, customDesignImage, cartId: Date.now() }];
      }
      
      const existingItem = prevCart.find((item) => item._id === product._id && !item.customDesignImage);
      if (existingItem) {
        return prevCart.map((item) =>
          item._id === product._id && !item.customDesignImage
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { ...product, quantity, cartId: Date.now() }];
    });
  };

  const removeFromCart = (cartId) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartId !== cartId));
  };

  const updateQuantity = (cartId, quantity) => {
    setCart((prevCart) =>
      prevCart.map((item) => (item.cartId === cartId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};
