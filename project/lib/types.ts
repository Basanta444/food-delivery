export type Restaurant = {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  rating: number;
  review_count: number;
  delivery_fee: number;
  delivery_time_min: number;
  delivery_time_max: number;
  price_level: number;
  image_url: string;
  is_featured: boolean;
  is_popular: boolean;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  icon: string;
  image_url: string;
  sort_order: number;
};

export type MenuItem = {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  is_popular: boolean;
  created_at: string;
};

export type OrderStatus = 'pending' | 'preparing' | 'delivering' | 'delivered';

export type Order = {
  id: string;
  restaurant_id: string;
  restaurant_name: string;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  total: number;
  delivery_address: string;
  customer_name: string;
  customer_phone: string;
  notes: string;
  items_count: number;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  name: string;
  price: number;
  quantity: number;
  image_url: string;
};

export type CartItem = {
  id: string;
  menu_item_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  quantity: number;
  restaurant_id: string;
  restaurant_name: string;
};
