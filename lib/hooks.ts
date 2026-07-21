import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Category, MenuItem, Order, OrderItem, Restaurant } from '@/lib/types';

export function useRestaurants() {
  const [data, setData] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: rows, error: err } = await supabase
      .from('restaurants')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError(err.message);
    } else {
      setData((rows ?? []) as Restaurant[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}

export function useCategories() {
  const [data, setData] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: rows, error: err } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });
      if (err) setError(err.message);
      else setData((rows ?? []) as Category[]);
      setLoading(false);
    })();
  }, []);

  return { data, loading, error };
}

export function useRestaurant(id: string | undefined) {
  const [data, setData] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    (async () => {
      const { data: row, error: err } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (err) setError(err.message);
      else setData(row as Restaurant | null);
      setLoading(false);
    })();
  }, [id]);

  return { data, loading, error };
}

export function useMenuItems(restaurantId: string | undefined) {
  const [data, setData] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!restaurantId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data: rows, error: err } = await supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('is_popular', { ascending: false });
    if (err) setError(err.message);
    else setData((rows ?? []) as MenuItem[]);
    setLoading(false);
  }, [restaurantId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}

export function useOrders() {
  const [data, setData] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data: rows, error: err } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) setError(err.message);
    else setData((rows ?? []) as Order[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, refresh };
}

export function useOrderItems(orderId: string | undefined) {
  const [data, setData] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    (async () => {
      const { data: rows } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderId);
      setData((rows ?? []) as OrderItem[]);
      setLoading(false);
    })();
  }, [orderId]);

  return { data, loading };
}

export type CreateOrderInput = {
  restaurant_id: string;
  restaurant_name: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  delivery_address: string;
  customer_name: string;
  customer_phone: string;
  notes: string;
  items_count: number;
  items: Array<{
    menu_item_id: string;
    name: string;
    price: number;
    quantity: number;
    image_url: string;
  }>;
};

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const { data: orderRow, error: orderErr } = await supabase
    .from('orders')
    .insert({
      restaurant_id: input.restaurant_id,
      restaurant_name: input.restaurant_name,
      status: 'pending',
      subtotal: input.subtotal,
      delivery_fee: input.delivery_fee,
      total: input.total,
      delivery_address: input.delivery_address,
      customer_name: input.customer_name,
      customer_phone: input.customer_phone,
      notes: input.notes,
      items_count: input.items_count,
    })
    .select()
    .single();

  if (orderErr) throw new Error(orderErr.message);
  const order = orderRow as Order;

  if (input.items.length > 0) {
    const { error: itemsErr } = await supabase
      .from('order_items')
      .insert(
        input.items.map((i) => ({
          order_id: order.id,
          menu_item_id: i.menu_item_id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image_url: i.image_url,
        })),
      );
    if (itemsErr) throw new Error(itemsErr.message);
  }

  return order;
}

// ADD THIS TO THE BOTTOM OF lib/hooks.ts

export function useFavoriteStatus(restaurantId: string | undefined, userId: string | undefined) {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!restaurantId || !userId) return;
    
    // Check if it's already favorited
    (async () => {
      const { data } = await supabase
        .from('favorites')
        .select('id')
        .eq('restaurant_id', restaurantId)
        .eq('user_id', userId)
        .maybeSingle();
      
      setIsFavorite(!!data);
    })();
  }, [restaurantId, userId]);

  const toggleFavorite = async () => {
    if (!userId || !restaurantId) return;

    // Optimistic UI update (feels instant to the user)
    const newStatus = !isFavorite;
    setIsFavorite(newStatus);

    if (newStatus) {
      await supabase.from('favorites').insert({ restaurant_id: restaurantId, user_id: userId });
    } else {
      await supabase.from('favorites').delete().eq('restaurant_id', restaurantId).eq('user_id', userId);
    }
  };

  return { isFavorite, toggleFavorite };
}

export function useFavoritesCount(userId: string | undefined) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!userId) return;
    
    // Fetch the total count of favorites for this user
    (async () => {
      const { count } = await supabase
        .from('favorites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      if (count !== null) setCount(count);
    })();
  }, [userId]);

  return count;
}