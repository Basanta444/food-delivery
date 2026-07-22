import { useRouter, Stack } from 'expo-router';
import { 
  ArrowLeft, Check, CreditCard, MapPin, User, 
  Phone, StickyNote, Wallet, CheckCircle2, Circle 
} from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useCart } from '@/lib/cart/CartContext';
import { createOrder } from '@/lib/hooks';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import { useAuth } from '@/lib/AuthContext'; 

export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useAuth(); 

  const { items, subtotal, clear, restaurantId, restaurantName } = useCart();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('Kathmandu, Nepal');
  const [notes, setNotes] = useState('');
  
  // NEW: Payment method state
  const [paymentMethod, setPaymentMethod] = useState<'esewa' | 'khalti' | 'card'>('esewa');
  
  const [placing, setPlacing] = useState(false);
  const [placedId, setPlacedId] = useState<string | null>(null);

  const deliveryFee = 2.99;
  const tax = subtotal * 0.08;
  const total = subtotal + deliveryFee + tax;

  const canPlace = name.trim().length > 0 && phone.trim().length > 0 && address.trim().length > 0 && items.length > 0;

  const placeOrder = async () => {
    if (!canPlace || !restaurantId || !user) return; 
    setPlacing(true);
    
    try {
      // ==========================================
      // MOCK TEST PAYMENT FLOW
      // ==========================================
      if (paymentMethod === 'esewa') {
        // In the future: Redirect to eSewa Sandbox URL here
        console.log('Initiating eSewa test payment...');
        await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate 2 second payment process
      } else if (paymentMethod === 'khalti') {
        // In the future: Initialize Khalti SDK or Redirect here
        console.log('Initiating Khalti test payment...');
        await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate 2 second payment process
      }
      // ==========================================

      const order = await createOrder({
        user_id: user.id, 
        restaurant_id: restaurantId,
        restaurant_name: restaurantName ?? '',
        subtotal,
        delivery_fee: deliveryFee,
        total,
        delivery_address: address,
        customer_name: name,
        customer_phone: phone,
        notes,
        items_count: items.reduce((s, i) => s + i.quantity, 0),
        items: items.map((i) => ({
          menu_item_id: i.menu_item_id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image_url: i.image_url,
        })),
      });
      setPlacedId(order.id);
      clear();
    } catch (err) {
      Alert.alert('Order failed', (err as Error).message);
    } finally {
      setPlacing(false);
    }
  };

  // GUEST CHECKOUT BLOCKER
  if (!user) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.header}>
          <Pressable style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]} onPress={() => router.back()}>
            <ArrowLeft size={20} color={colors.neutral[900]} />
          </Pressable>
          <Text style={styles.title}>Checkout</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}>
          <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: colors.neutral[200], alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg }}>
             <User size={48} color={colors.neutral[400]} />
          </View>
          <Text style={{ ...typography.h2, fontFamily: 'Sora-Bold', color: colors.neutral[900], textAlign: 'center', marginBottom: spacing.sm }}>
            Almost there!
          </Text>
          <Text style={{ ...typography.body, fontFamily: 'Inter-Regular', color: colors.neutral[500], textAlign: 'center', marginBottom: spacing.xl }}>
            Please sign in or create an account to complete your order.
          </Text>
          
          <Pressable
            style={({ pressed }) => [{ backgroundColor: colors.primary[500], paddingVertical: spacing.md, paddingHorizontal: spacing.xl, borderRadius: radius.lg, width: '100%', alignItems: 'center' }, pressed && styles.pressed]}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={{ ...typography.label, color: colors.neutral[0], fontFamily: 'Inter-SemiBold' }}>Sign In / Sign Up</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (placedId) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.successCard}>
          <View style={styles.successIcon}>
            <Check size={40} color={colors.neutral[0]} strokeWidth={3} />
          </View>
          <Text style={styles.successTitle}>Order placed!</Text>
          <Text style={styles.successSub}>
            Your order is now being prepared. You can track its status in the Orders tab.
          </Text>
          <View style={styles.successActions}>
            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              onPress={() => {
                router.dismiss();
                router.push(`/order/${placedId}`);
              }}
            >
              <Text style={styles.primaryBtnText}>Track order</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
              onPress={() => {
                router.dismiss();
                router.push('/(tabs)/orders'); 
              }}
            >
              <Text style={styles.secondaryBtnText}>Go to orders</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <Pressable style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]} onPress={() => router.back()}>
          <ArrowLeft size={20} color={colors.neutral[900]} />
        </Pressable>
        <Text style={styles.title}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery details</Text>
          <View style={styles.field}>
            <User size={18} color={colors.neutral[400]} />
            <TextInput
              style={styles.input}
              placeholder="Full name"
              placeholderTextColor={colors.neutral[400]}
              value={name}
              onChangeText={setName}
            />
          </View>
          <View style={styles.field}>
            <Phone size={18} color={colors.neutral[400]} />
            <TextInput
              style={styles.input}
              placeholder="Phone number"
              placeholderTextColor={colors.neutral[400]}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>
          <View style={styles.field}>
            <MapPin size={18} color={colors.neutral[400]} />
            <TextInput
              style={styles.input}
              placeholder="Delivery address"
              placeholderTextColor={colors.neutral[400]}
              value={address}
              onChangeText={setAddress}
              multiline
            />
          </View>
          <View style={[styles.field, styles.fieldMultiline]}>
            <StickyNote size={18} color={colors.neutral[400]} style={{ marginTop: 2 }} />
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Delivery notes (optional)"
              placeholderTextColor={colors.neutral[400]}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* ==========================================
            UPDATED PAYMENT SECTION 
            ========================================== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment</Text>
          
          {/* eSewa Option */}
          <Pressable 
            style={[styles.paymentCard, paymentMethod === 'esewa' && styles.paymentCardSelected]}
            onPress={() => setPaymentMethod('esewa')}
          >
            <View style={styles.paymentLeft}>
              <View style={[styles.cardChip, { backgroundColor: '#e5f5e3' }]}>
                <Wallet size={20} color="#60bb46" /> 
              </View>
              <View>
                <Text style={styles.cardLabel}>eSewa Mobile Wallet</Text>
                <Text style={styles.cardSub}>Pay instantly via eSewa</Text>
              </View>
            </View>
            {paymentMethod === 'esewa' ? <CheckCircle2 size={24} color="#60bb46" /> : <Circle size={24} color={colors.neutral[300]} />}
          </Pressable>

          {/* Khalti Option */}
          <Pressable 
            style={[styles.paymentCard, paymentMethod === 'khalti' && styles.paymentCardSelected]}
            onPress={() => setPaymentMethod('khalti')}
          >
            <View style={styles.paymentLeft}>
              <View style={[styles.cardChip, { backgroundColor: '#f2e8f9' }]}>
                <Wallet size={20} color="#5c2d91" /> 
              </View>
              <View>
                <Text style={styles.cardLabel}>Khalti Wallet</Text>
                <Text style={styles.cardSub}>Pay instantly via Khalti</Text>
              </View>
            </View>
            {paymentMethod === 'khalti' ? <CheckCircle2 size={24} color="#5c2d91" /> : <Circle size={24} color={colors.neutral[300]} />}
          </Pressable>

          {/* Card Option */}
          <Pressable 
            style={[styles.paymentCard, paymentMethod === 'card' && styles.paymentCardSelected]}
            onPress={() => setPaymentMethod('card')}
          >
            <View style={styles.paymentLeft}>
              <View style={styles.cardChip}>
                <CreditCard size={16} color={colors.neutral[700]} />
              </View>
              <View>
                <Text style={styles.cardLabel}>Credit/Debit Card</Text>
                <Text style={styles.cardSub}>Visa •••• 4242</Text>
              </View>
            </View>
            {paymentMethod === 'card' ? <CheckCircle2 size={24} color={colors.primary[600]} /> : <Circle size={24} color={colors.neutral[300]} />}
          </Pressable>
        </View>
        {/* ========================================== */}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order summary</Text>
          <View style={styles.summaryCard}>
            {items.map((i) => (
              <View key={i.id} style={styles.summaryRow}>
                <Text style={styles.summaryQty}>{i.quantity}×</Text>
                <Text style={styles.summaryName} numberOfLines={1}>{i.name}</Text>
                <Text style={styles.summaryValue}>${(i.price * i.quantity).toFixed(2)}</Text>
              </View>
            ))}
            <View style={styles.divider} />
            <Row label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
            <Row label="Delivery fee" value={`$${deliveryFee.toFixed(2)}`} />
            <Row label="Tax (8%)" value={`$${tax.toFixed(2)}`} />
            <View style={styles.divider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>
          </View>
        </View>
        <View style={{ height: 120 }} />
      </ScrollView>

      <View style={styles.floatingBar}>
        <View>
          <Text style={styles.floatingTotal}>${total.toFixed(2)}</Text>
          <Text style={styles.floatingLabel}>Total</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.placeBtn,
            (!canPlace || placing) && styles.placeBtnDisabled,
            pressed && styles.pressed,
          ]}
          onPress={placeOrder}
          disabled={!canPlace || placing}
        >
          <Text style={styles.placeBtnText}>
            {placing ? 'Processing...' : 'Place order'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLineLabel}>{label}</Text>
      <Text style={styles.summaryLineValue}>{value}</Text>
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
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.neutral[0],
    paddingHorizontal: spacing.md,
    height: 54,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  fieldMultiline: {
    height: 96,
    alignItems: 'flex-start',
    paddingTop: spacing.md,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.neutral[900],
    fontFamily: 'Inter-Regular',
    paddingVertical: 0,
  },
  inputMultiline: {
    textAlignVertical: 'top',
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.neutral[0],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
    marginBottom: spacing.xs, // Added slight margin between cards
  },
  paymentCardSelected: {
    borderColor: colors.primary[500],
    backgroundColor: colors.primary[50], // Light highlight when selected
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardChip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardLabel: {
    ...typography.label,
    color: colors.neutral[900],
    fontFamily: 'Inter-SemiBold',
  },
  cardSub: {
    ...typography.caption,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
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
    gap: spacing.sm,
  },
  summaryQty: {
    ...typography.label,
    color: colors.primary[600],
    fontFamily: 'Inter-SemiBold',
    minWidth: 24,
  },
  summaryName: {
    flex: 1,
    ...typography.body,
    color: colors.neutral[800],
    fontFamily: 'Inter-Regular',
  },
  summaryValue: {
    ...typography.label,
    color: colors.neutral[900],
    fontFamily: 'Inter-SemiBold',
  },
  summaryLineLabel: {
    flex: 1,
    ...typography.body,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
  },
  summaryLineValue: {
    ...typography.label,
    color: colors.neutral[900],
    fontFamily: 'Inter-SemiBold',
  },
  divider: {
    height: 1,
    backgroundColor: colors.neutral[100],
    marginVertical: 2,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    ...typography.h3,
    color: colors.neutral[900],
    fontFamily: 'Sora-SemiBold',
  },
  totalValue: {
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
  placeBtn: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.lg + 4,
    paddingVertical: spacing.md - 2,
    borderRadius: radius.lg,
  },
  placeBtnDisabled: {
    backgroundColor: colors.neutral[400],
  },
  placeBtnText: {
    ...typography.button,
    color: colors.neutral[0],
    fontFamily: 'Sora-Bold',
  },
  successCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  successIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.success[500],
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.elevated,
  },
  successTitle: {
    ...typography.h1,
    color: colors.neutral[900],
    fontFamily: 'Sora-Bold',
    textAlign: 'center',
  },
  successSub: {
    ...typography.body,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
    textAlign: 'center',
  },
  successActions: {
    flexDirection: 'column',
    gap: spacing.sm,
    width: '100%',
    marginTop: spacing.md,
  },
  primaryBtn: {
    backgroundColor: colors.primary[500],
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  primaryBtnText: {
    ...typography.button,
    color: colors.neutral[0],
    fontFamily: 'Sora-Bold',
  },
  secondaryBtn: {
    backgroundColor: colors.neutral[100],
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    alignItems: 'center',
  },
  secondaryBtnText: {
    ...typography.button,
    color: colors.neutral[800],
    fontFamily: 'Sora-SemiBold',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});