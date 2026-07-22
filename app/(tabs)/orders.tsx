import { useRouter } from 'expo-router';
import { ChevronRight, Receipt } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/EmptyState';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ErrorState';
import { useOrders } from '@/lib/hooks';
import { useAuth } from '@/lib/AuthContext'; // <-- 1. Import useAuth
import { STATUS_COLOR, STATUS_LABEL } from '@/lib/status';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';

export default function OrdersScreen() {
  const router = useRouter();
  const { user } = useAuth(); // <-- 2. Get the current user
  const { data: orders, loading, error } = useOrders();

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Orders</Text>
      </View>

      {/* 3. Check if the user is a Guest (not logged in) */}
      {!user ? (
        <EmptyState
          icon={<Receipt size={36} color={colors.neutral[400]} />}
          title="Log in to view orders"
          subtitle="You need an account to track and view past orders."
        />
      ) : loading && orders.length === 0 ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Receipt size={36} color={colors.neutral[400]} />}
          title="No orders yet"
          subtitle="When you place an order, it will show up here."
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
        >
          {orders.map((order) => {
            const date = new Date(order.created_at);
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
            return (
              <Pressable
                key={order.id}
                style={({ pressed }) => [styles.orderCard, pressed && styles.pressed]}
                onPress={() => router.push(`/order/${order.id}`)}
              >
                <View style={styles.orderTop}>
                  <View style={styles.orderInfo}>
                    <Text style={styles.orderRestaurant} numberOfLines={1}>
                      {order.restaurant_name}
                    </Text>
                    <Text style={styles.orderMeta}>
                      {order.items_count} items · ${order.total.toFixed(2)}
                    </Text>
                    <Text style={styles.orderDate}>
                      {dateStr} · {timeStr}
                    </Text>
                  </View>
                  <View style={[styles.statusPill, { backgroundColor: STATUS_COLOR[order.status as keyof typeof STATUS_COLOR] + '22' }]}>
                    <View style={[styles.statusDot, { backgroundColor: STATUS_COLOR[order.status as keyof typeof STATUS_COLOR] }]} />
                    <Text style={[styles.statusText, { color: STATUS_COLOR[order.status as keyof typeof STATUS_COLOR] }]}>
                      {STATUS_LABEL[order.status as keyof typeof STATUS_LABEL]}
                    </Text>
                  </View>
                </View>
                <View style={styles.orderBottom}>
                  <Text style={styles.trackText}>Track or view details</Text>
                  <ChevronRight size={16} color={colors.neutral[400]} />
                </View>
              </Pressable>
            );
          })}
          <View style={{ height: spacing.xxl }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.neutral[50],
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg + 28,
    paddingBottom: spacing.md,
    backgroundColor: colors.neutral[0],
    borderBottomColor: colors.neutral[100],
    borderBottomWidth: 1,
  },
  title: {
    ...typography.h1,
    color: colors.neutral[900],
    fontFamily: 'Sora-Bold',
  },
  list: {
    padding: spacing.md,
    gap: spacing.md,
  },
  orderCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.neutral[100],
    ...shadows.card,
    gap: spacing.md,
  },
  orderTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  orderInfo: {
    flex: 1,
    gap: 2,
  },
  orderRestaurant: {
    ...typography.h3,
    color: colors.neutral[900],
    fontFamily: 'Sora-SemiBold',
  },
  orderMeta: {
    ...typography.bodySmall,
    color: colors.neutral[700],
    fontFamily: 'Inter-Medium',
  },
  orderDate: {
    ...typography.caption,
    color: colors.neutral[400],
    fontFamily: 'Inter-Regular',
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'Inter-SemiBold',
  },
  orderBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopColor: colors.neutral[100],
    borderTopWidth: 1,
  },
  trackText: {
    ...typography.label,
    color: colors.primary[600],
    fontFamily: 'Inter-SemiBold',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});