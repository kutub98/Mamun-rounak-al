"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";

const ShopContext = createContext();

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);

  // ✅ Load from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    const savedFavs = localStorage.getItem("favorites");
    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
  }, []);

  // ✅ Save to localStorage on change
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  // ✅ Add to cart
  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        toast.info(`${product.name} quantity increased in your cart`);
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      toast.success(`${product.name} added to your cart`);
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  // ✅ Remove from cart
  const removeFromCart = (id) => {
    const item = cart.find((p) => p.id === id);
    if (item) toast.error(`${item.name} removed from your cart`);
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  // ✅ Toggle favorite
  const toggleFavorite = (product) => {
    setFavorites((prev) => {
      if (prev.find((fav) => fav.id === product.id)) {
        toast.warning(`${product.name} removed from favorites`);
        return prev.filter((fav) => fav.id !== product.id);
      }
      toast.success(`${product.name} added to favorites ❤️`);
      return [...prev, product];
    });
  };

  const isFavorite = (id) => favorites.some((fav) => fav.id === id);

  return (
    <ShopContext.Provider
      value={{
        cart,
        favorites,
        addToCart,
        removeFromCart,
        toggleFavorite,
        isFavorite,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export const useShop = () => useContext(ShopContext);
