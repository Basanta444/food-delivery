import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert, RefreshControl } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import { LoadingState } from '@/components/LoadingState';
import { ORDER_STATUSES, STATUS_COLOR, STATUS_LABEL, STATUS_STEP } from '@/lib/status';
import type { Order, OrderStatus } from '@/lib/types';
import { ChevronRight, MapPin, Receipt } from 'lucide-react-native';

export default function AdminOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  async function fetchOrders() {
    // Fetch all orders from newest to oldest
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Error fetching orders', error.message);
    } else {
      setOrders(data as Order[]);
    }
    setLoading(false);
    setRefreshing(false);
  }

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  async function advanceOrderStatus(order: Order) {
    const currentStep = STATUS_STEP[order.status as OrderStatus];
    const nextStatus = ORDER_STATUSES[currentStep + 1] as OrderStatus | undefined;

    if (!nextStatus) return; // Already at final status

    const { error } = await supabase
      .from('orders')
      .update({ status: nextStatus })
      .eq('id', order.id);

    if (error) {
      Alert.alert('Error updating status', error.message);
    } else {
      // Update local UI state
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o))
      );
    }
  }

  if (loading) return <LoadingState />;

  return (
    <View style={styles.screen}>
      <Stack.Screen 
        options={{ 
          title: 'Manage Orders',
          headerTitleStyle: { fontFamily: 'Sora-SemiBold' },
          headerStyle: { backgroundColor: colors.neutral[0] },
          headerShadowVisible: false,
        }} 
      />

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary[500]} />}
        renderItem={({ item }) => {
          const currentStep = STATUS_STEP[item.status as OrderStatus];
          const nextStatus = ORDER_STATUSES[currentStep + 1] as OrderStatus | undefined;

          return (
            <View style={styles.card}>
              {/* Header: Customer Name & Status Badge */}
              <View style={styles.cardHeader}>
                <Text style={styles.customerName}>{item.customer_name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLOR[item.status as OrderStatus] }]}>
                  <Text style={styles.statusBadgeText}>
                    {STATUS_LABEL[item.status as OrderStatus]}
                  </Text>
                </View>
              </View>

              {/* Order Info */}
              <View style={styles.infoRow}>
                <Receipt size={16} color={colors.neutral[500]} />
                <Text style={styles.infoText}>
                  {item.restaurant_name} • ${item.total.toFixed(2)}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <MapPin size={16} color={colors.neutral[500]} />
                <Text style={styles.infoText} numberOfLines={1}>
                  {item.delivery_address}
                </Text>
              </View>
              
              <Text style={styles.orderId}>ID: {item.id.slice(0, 8).toUpperCase()}</Text>

              {/* Action Buttons */}
              <View style={styles.actionRow}>
                {/* Advance Status Button */}
                {nextStatus ? (
                  <Pressable 
                    style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
                    onPress={() => advanceOrderStatus(item)}
                  >
                    <Text style={styles.primaryBtnText}>
                      Move to {STATUS_LABEL[nextStatus]}
                    </Text>
                    <ChevronRight size={16} color={colors.neutral[0]} />
                  </Pressable>
                ) : (
                  <View style={styles.completedBtn}>
                    <Text style={styles.completedBtnText}>Order Completed</Text>
                  </View>
                )}
              </View>

            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.emptyText}>No orders found.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.neutral[50] },
  list: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  card: { 
    backgroundColor: colors.neutral[0], 
    padding: spacing.md, 
    borderRadius: radius.lg, 
    ...shadows.card,
    gap: spacing.sm 
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  customerName: { ...typography.h3, fontFamily: 'Sora-Bold', color: colors.neutral[900] },
  
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  statusBadgeText: { fontSize: 11, fontFamily: 'Inter-SemiBold', color: colors.neutral[0], letterSpacing: 0.5 },
  
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  infoText: { ...typography.body, color: colors.neutral[700], fontFamily: 'Inter-Medium', flex: 1 },
  
  orderId: { ...typography.caption, color: colors.neutral[400], fontFamily: 'Inter-Regular', marginTop: 4 },
  
  actionRow: { marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.neutral[100] },
  
  primaryBtn: { 
    backgroundColor: colors.primary[500], 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md - 2, 
    borderRadius: radius.md, 
    gap: spacing.xs
  },
  primaryBtnText: { ...typography.label, color: colors.neutral[0], fontFamily: 'Inter-SemiBold' },
  
  completedBtn: { 
    backgroundColor: colors.neutral[100], 
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md - 2, 
    borderRadius: radius.md, 
  },
  completedBtnText: { ...typography.label, color: colors.neutral[400], fontFamily: 'Inter-SemiBold' },
  
  emptyText: { textAlign: 'center', marginTop: spacing.xl, color: colors.neutral[500], ...typography.body },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] }
});