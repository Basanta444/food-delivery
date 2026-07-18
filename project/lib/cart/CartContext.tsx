import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, MenuItem, Restaurant } from '@/lib/types';

type CartContextValue = {
  items: CartItem[];
  restaurantId: string | null;
  restaurantName: string | null;
  add: (item: MenuItem, restaurant: Restaurant) => void;
  increment: (menuItemId: string) => void;
  decrement: (menuItemId: string) => void;
  remove: (menuItemId: string) => void;
  clear: () => void;
  quantityOf: (menuItemId: string) => number;
  count: number;
  subtotal: number;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [restaurantName, setRestaurantName] = useState<string | null>(null);

  const add: CartContextValue['add'] = (item, restaurant) => {
    setItems((prev) => {
      if (restaurantId && restaurantId !== restaurant.id && prev.length > 0) {
        return [
          {
            id: `${item.id}-${Date.now()}`,
            menu_item_id: item.id,
            name: item.name,
            description: item.description,
            price: item.price,
            image_url: item.image_url,
            quantity: 1,
            restaurant_id: restaurant.id,
            restaurant_name: restaurant.name,
          },
        ];
      }
      setRestaurantId(restaurant.id);
      setRestaurantName(restaurant.name);
      const existing = prev.find((p) => p.menu_item_id === item.id);
      if (existing) {
        return prev.map((p) =>
          p.menu_item_id === item.id ? { ...p, quantity: p.quantity + 1 } : p,
        );
      }
      return [
        ...prev,
        {
          id: `${item.id}-${Date.now()}`,
          menu_item_id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          image_url: item.image_url,
          quantity: 1,
          restaurant_id: restaurant.id,
          restaurant_name: restaurant.name,
        },
      ];
    });
  };

  const increment: CartContextValue['increment'] = (menuItemId) => {
    setItems((prev) =>
      prev.map((p) =>
        p.menu_item_id === menuItemId ? { ...p, quantity: p.quantity + 1 } : p,
      ),
    );
  };

  const decrement: CartContextValue['decrement'] = (menuItemId) => {
    setItems((prev) =>
      prev
        .map((p) =>
          p.menu_item_id === menuItemId ? { ...p, quantity: p.quantity - 1 } : p,
        )
        .filter((p) => p.quantity > 0),
    );
  };

  const remove: CartContextValue['remove'] = (menuItemId) => {
    setItems((prev) => prev.filter((p) => p.menu_item_id !== menuItemId));
  };

  const clear: CartContextValue['clear'] = () => {
    setItems([]);
    setRestaurantId(null);
    setRestaurantName(null);
  };

  const quantityOf: CartContextValue['quantityOf'] = (menuItemId) =>
    items.find((p) => p.menu_item_id === menuItemId)?.quantity ?? 0;

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
      items,
      restaurantId,
      restaurantName,
      add,
      increment,
      decrement,
      remove,
      clear,
      quantityOf,
      count,
      subtotal,
    };
  }, [items, restaurantId, restaurantName]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
