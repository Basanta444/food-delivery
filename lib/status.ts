import type { OrderStatus } from '@/lib/types';
import { colors } from '@/lib/theme';

export const ORDER_STATUSES: OrderStatus[] = ['pending', 'preparing', 'delivering', 'delivered'];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Order received',
  preparing: 'Preparing',
  delivering: 'On the way',
  delivered: 'Delivered',
};

export const STATUS_STEP: Record<OrderStatus, number> = {
  pending: 0,
  preparing: 1,
  delivering: 2,
  delivered: 3,
};

export const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: colors.warning[500],
  preparing: colors.accent[400],
  delivering: colors.secondary[500],
  delivered: colors.success[500],
};
