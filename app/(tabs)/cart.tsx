import { useRouter } from 'expo-router';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react-native';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/EmptyState';
import { useCart } from '@/lib/cart/CartContext';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';

export default function CartScreen() {
  const router = useRouter();
  const { items, subtotal, increment, decrement, remove, clear, restaurantName } = useCart();

  const deliveryFee = items.length > 0 ? 2.99 : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + deliveryFee + tax;

  if (items.length === 0) {
    return (
      <View style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Cart</Text>
        </View>
        <EmptyState
          icon={<ShoppingBag size={36} color={colors.neutral[400]} />}
          title="Your cart is empty"
          subtitle="Browse restaurants and add something tasty."
        />
        <View style={styles.footerBtnWrap}>
          <Pressable
            style={({ pressed }) => [styles.browseBtn, pressed && styles.pressed]}
            onPress={() => router.push('/')}
          >
            <Text style={styles.browseBtnText}>Browse restaurants</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Cart</Text>
        <Pressable onPress={clear} hitSlop={8}>
          <Text style={styles.clearText}>Clear all</Text>
        </Pressable>
      </View>

      <View style={styles.restaurantBanner}>
        <Text style={styles.bannerLabel}>Ordering from</Text>
        <Text style={styles.bannerName}>{restaurantName}</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {items.map((item) => (
          <View key={item.id} style={styles.cartRow}>
            <Image source={{ uri: item.image_url }} style={styles.image} />
            <View style={styles.rowInfo}>
              <View style={styles.rowTop}>
                <Text style={styles.rowName} numberOfLines={1}>{item.name}</Text>
                <Pressable onPress={() => remove(item.menu_item_id)} hitSlop={8}>
                  <Trash2 size={16} color={colors.neutral[400]} />
                </Pressable>
              </View>
              <Text style={styles.rowPrice}>${item.price.toFixed(2)}</Text>
              <View style={styles.rowBottom}>
                <View style={styles.stepper}>
                  <Pressable
                    style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
                    onPress={() => decrement(item.menu_item_id)}
                  >
                    <Minus size={14} color={colors.neutral[700]} strokeWidth={2.5} />
                  </Pressable>
                  <Text style={styles.qty}>{item.quantity}</Text>
                  <Pressable
                    style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
                    onPress={() => increment(item.menu_item_id)}
                  >
                    <Plus size={14} color={colors.neutral[700]} strokeWidth={2.5} />
                  </Pressable>
                </View>
                <Text style={styles.lineTotal}>${(item.price * item.quantity).toFixed(2)}</Text>
              </View>
            </View>
          </View>
        ))}

        <View style={styles.summary}>
          <SummaryRow label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
          <SummaryRow label="Delivery fee" value={`$${deliveryFee.toFixed(2)}`} />
          <SummaryRow label="Tax (8%)" value={`$${tax.toFixed(2)}`} />
          <View style={styles.summaryDivider} />
          <View style={styles.summaryTotalRow}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotal}>${total.toFixed(2)}</Text>
          </View>
        </View>
        <View style={{ height: 120 }} />
      </ScrollView>

      <View style={styles.floatingBar}>
        <View>
          <Text style={styles.floatingTotal}>${total.toFixed(2)}</Text>
          <Text style={styles.floatingLabel}>Total · {items.length} items</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.checkoutBtn, pressed && styles.pressed]}
          onPress={() => router.push('/checkout')}
        >
          <Text style={styles.checkoutBtnText}>Checkout</Text>
        </Pressable>
      </View>
    </View>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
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
    ...typography.h1,
    color: colors.neutral[900],
    fontFamily: 'Sora-Bold',
  },
  clearText: {
    ...typography.label,
    color: colors.error[500],
    fontFamily: 'Inter-SemiBold',
  },
  restaurantBanner: {
    backgroundColor: colors.primary[50],
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    gap: 2,
  },
  bannerLabel: {
    ...typography.caption,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bannerName: {
    ...typography.h3,
    color: colors.neutral[900],
    fontFamily: 'Sora-SemiBold',
  },
  list: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  cartRow: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.neutral[0],
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.neutral[100],
  },
  image: {
    width: 76,
    height: 76,
    borderRadius: radius.md,
    resizeMode: 'cover',
    backgroundColor: colors.neutral[100],
  },
  rowInfo: {
    flex: 1,
    gap: 6,
    justifyContent: 'space-between',
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  rowName: {
    ...typography.h3,
    color: colors.neutral[900],
    fontFamily: 'Sora-SemiBold',
    flex: 1,
  },
  rowPrice: {
    ...typography.bodySmall,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
  },
  rowBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.neutral[100],
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  stepBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.neutral[0],
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  qty: {
    ...typography.label,
    color: colors.neutral[900],
    fontFamily: 'Inter-SemiBold',
    minWidth: 16,
    textAlign: 'center',
  },
  lineTotal: {
    ...typography.h3,
    color: colors.neutral[900],
    fontFamily: 'Sora-SemiBold',
  },
  summary: {
    backgroundColor: colors.neutral[0],
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm + 2,
    borderWidth: 1,
    borderColor: colors.neutral[100],
    marginTop: spacing.sm,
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
  summaryValue: {
    ...typography.label,
    color: colors.neutral[900],
    fontFamily: 'Inter-SemiBold',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: colors.neutral[100],
    marginVertical: 2,
  },
  summaryTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryTotalLabel: {
    ...typography.h3,
    color: colors.neutral[900],
    fontFamily: 'Sora-SemiBold',
  },
  summaryTotal: {
    ...typography.h2,
    color: colors.primary[600],
    fontFamily: 'Sora-Bold',
  },
  floatingBar: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.md,
    right: spacing.md,
    backgroundColor: colors.neutral[900],
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.floating,
  },
  floatingTotal: {
    ...typography.h2,
    color: colors.neutral[0],
    fontFamily: 'Sora-Bold',
  },
  floatingLabel: {
    ...typography.caption,
    color: colors.neutral[400],
    fontFamily: 'Inter-Regular',
  },
  checkoutBtn: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.lg + 4,
    paddingVertical: spacing.md - 2,
    borderRadius: radius.lg,
  },
  checkoutBtnText: {
    ...typography.button,
    color: colors.neutral[0],
    fontFamily: 'Sora-Bold',
  },
  footerBtnWrap: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.md,
    right: spacing.md,
  },
  browseBtn: {
    backgroundColor: colors.primary[500],
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  browseBtnText: {
    ...typography.button,
    color: colors.neutral[0],
    fontFamily: 'Sora-Bold',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
