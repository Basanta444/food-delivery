import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { ArrowLeft, ChefHat, Bike, Home, Receipt, Truck } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/EmptyState';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ErrorState';
import { supabase } from '@/lib/supabase';
import { useOrderItems } from '@/lib/hooks';
import { ORDER_STATUSES, STATUS_COLOR, STATUS_LABEL, STATUS_STEP } from '@/lib/status';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import type { Order, OrderStatus } from '@/lib/types';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { data: items, loading: itemsLoading } = useOrderItems(id);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data: row, error: err } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (err) setError(err.message);
      else setOrder(row as Order | null);
      setLoading(false);
    })();
  }, [id]);

  useEffect(() => {
    if (!order || order.status === 'delivered') return;
    const interval = setInterval(async () => {
      const currentStep = STATUS_STEP[order.status];
      const nextStatus = ORDER_STATUSES[currentStep + 1] as OrderStatus | undefined;
      if (!nextStatus) return;
      const { data: updated } = await supabase
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', order.id)
        .select()
        .maybeSingle();
      if (updated) setOrder(updated as Order);
    }, 12000);
    return () => clearInterval(interval);
  }, [order]);

  if (loading) {
    return (
      <View style={styles.screen}>
        <LoadingState />
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.screen}>
        <ErrorState message={error} />
      </View>
    );
  }
  if (!order) {
    return (
      <View style={styles.screen}>
        <EmptyState title="Order not found" />
      </View>
    );
  }

  const currentStep = STATUS_STEP[order.status as OrderStatus];
  const steps = [
    { icon: Receipt, label: 'Order received' },
    { icon: ChefHat, label: 'Preparing' },
    { icon: Bike, label: 'On the way' },
    { icon: Home, label: 'Delivered' },
  ];

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <Pressable style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]} onPress={() => router.back()}>
          <ArrowLeft size={20} color={colors.neutral[900]} />
        </Pressable>
        <Text style={styles.title}>Order details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.statusHero}>
          <View style={[styles.statusBadge, { backgroundColor: STATUS_COLOR[order.status as OrderStatus] }]}>
            <Text style={styles.statusBadgeText}>
              {STATUS_LABEL[order.status as OrderStatus]}
            </Text>
          </View>
          <Text style={styles.restaurantName}>{order.restaurant_name}</Text>
          <Text style={styles.orderId}>Order #{order.id.slice(0, 8).toUpperCase()}</Text>
        </View>

        <View style={styles.trackingCard}>
          <Text style={styles.trackingTitle}>Delivery progress</Text>
          <View style={styles.trackingSteps}>
            {steps.map((step, idx) => {
              const isComplete = idx <= currentStep;
              const isCurrent = idx === currentStep;
              const StepIcon = step.icon;
              return (
                <View key={idx} style={styles.trackingStep}>
                  <View
                    style={[
                      styles.trackingIconWrap,
                      isComplete && { backgroundColor: STATUS_COLOR[order.status as OrderStatus] },
                      !isComplete && { backgroundColor: colors.neutral[200] },
                    ]}
                  >
                    <StepIcon
                      size={18}
                      color={isComplete ? colors.neutral[0] : colors.neutral[400]}
                      strokeWidth={2.5}
                    />
                  </View>
                  <Text
                    style={[
                      styles.trackingStepLabel,
                      isCurrent && { color: colors.neutral[900], fontFamily: 'Inter-SemiBold' },
                      !isCurrent && { color: colors.neutral[400] },
                    ]}
                  >
                    {step.label}
                  </Text>
                  {idx < steps.length - 1 && (
                    <View
                      style={[
                        styles.trackingConnector,
                        idx < currentStep && { backgroundColor: STATUS_COLOR[order.status as OrderStatus] },
                        idx >= currentStep && { backgroundColor: colors.neutral[200] },
                      ]}
                    />
                  )}
                </View>
              );
            })}
          </View>
          <View style={styles.etaCard}>
            <Truck size={18} color={colors.primary[600]} />
            <Text style={styles.etaText}>
              Estimated arrival in {order.status === 'delivered' ? 'Delivered' : '20–30 min'}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items</Text>
          <View style={styles.itemsCard}>
            {itemsLoading ? (
              <Text style={styles.loadingText}>Loading items…</Text>
            ) : items.length === 0 ? (
              <Text style={styles.loadingText}>No items.</Text>
            ) : (
              items.map((item) => (
                <View key={item.id} style={styles.itemRow}>
                  <Image source={{ uri: item.image_url }} style={styles.itemImage} />
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.itemQty}>{item.quantity} × ${item.price.toFixed(2)}</Text>
                  </View>
                  <Text style={styles.itemTotal}>${(item.price * item.quantity).toFixed(2)}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery details</Text>
          <View style={styles.detailsCard}>
            <DetailRow label="Address" value={order.delivery_address} />
            <DetailRow label="Customer" value={order.customer_name} />
            <DetailRow label="Phone" value={order.customer_phone} />
            {order.notes ? <DetailRow label="Notes" value={order.notes} /> : null}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment summary</Text>
          <View style={styles.summaryCard}>
            <SummaryRow label="Subtotal" value={`$${order.subtotal.toFixed(2)}`} />
            <SummaryRow label="Delivery fee" value={`$${order.delivery_fee.toFixed(2)}`} />
            <SummaryRow label="Total" value={`$${order.total.toFixed(2)}`} bold />
          </View>
        </View>
        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function SummaryRow({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, bold && styles.summaryLabelBold]}>{label}</Text>
      <Text style={[styles.summaryValue, bold && styles.summaryValueBold]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.neutral[50],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg + 28,
    paddingBottom: spacing.md,
    backgroundColor: colors.neutral[0],
    borderBottomColor: colors.neutral[100],
    borderBottomWidth: 1,
  },
  title: {
    ...typography.h2,
    color: colors.neutral[900],
    fontFamily: 'Sora-Bold',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.md,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  statusHero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  statusBadge: {
    paddingHorizontal: spacing.md + 4,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  statusBadgeText: {
    ...typography.label,
    color: colors.neutral[0],
    fontFamily: 'Sora-SemiBold',
  },
  restaurantName: {
    ...typography.h2,
    color: colors.neutral[900],
    fontFamily: 'Sora-Bold',
    textAlign: 'center',
  },
  orderId: {
    ...typography.caption,
    color: colors.neutral[400],
    fontFamily: 'Inter-Regular',
    letterSpacing: 0.5,
  },
  trackingCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.neutral[100],
    gap: spacing.md,
    ...shadows.card,
  },
  trackingTitle: {
    ...typography.label,
    color: colors.neutral[500],
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  trackingSteps: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  trackingStep: {
    alignItems: 'center',
    flex: 1,
    position: 'relative',
  },
  trackingIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  trackingStepLabel: {
    fontSize: 11,
    textAlign: 'center',
    fontFamily: 'Inter-Regular',
  },
  trackingConnector: {
    position: 'absolute',
    top: 20,
    left: '55%',
    right: '-45%',
    height: 3,
    borderRadius: 2,
    zIndex: -1,
  },
  etaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary[50],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md - 2,
    borderRadius: radius.md,
  },
  etaText: {
    ...typography.bodySmall,
    color: colors.neutral[800],
    fontFamily: 'Inter-SemiBold',
  },
  section: {
    gap: spacing.sm + 2,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.neutral[500],
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  itemsCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.neutral[100],
    gap: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  itemImage: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    resizeMode: 'cover',
    backgroundColor: colors.neutral[100],
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    ...typography.label,
    color: colors.neutral[900],
    fontFamily: 'Inter-SemiBold',
  },
  itemQty: {
    ...typography.caption,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
  },
  itemTotal: {
    ...typography.label,
    color: colors.neutral[900],
    fontFamily: 'Inter-SemiBold',
  },
  loadingText: {
    ...typography.body,
    color: colors.neutral[400],
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  detailsCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.neutral[100],
    gap: spacing.md,
  },
  detailRow: {
    gap: 2,
  },
  detailLabel: {
    ...typography.caption,
    color: colors.neutral[400],
    fontFamily: 'Inter-Regular',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    ...typography.body,
    color: colors.neutral[900],
    fontFamily: 'Inter-Medium',
  },
  summaryCard: {
    backgroundColor: colors.neutral[0],
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.neutral[100],
    gap: spacing.sm + 2,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    ...typography.body,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
  },
  summaryLabelBold: {
    ...typography.h3,
    color: colors.neutral[900],
    fontFamily: 'Sora-SemiBold',
  },
  summaryValue: {
    ...typography.label,
    color: colors.neutral[900],
    fontFamily: 'Inter-SemiBold',
  },
  summaryValueBold: {
    ...typography.h2,
    color: colors.primary[600],
    fontFamily: 'Sora-Bold',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
