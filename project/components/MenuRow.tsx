import { Image, StyleSheet, Text, View } from 'react-native';
import { Star } from 'lucide-react-native';
import { QuantityStepper } from '@/components/QuantityStepper';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import { useCart } from '@/lib/cart/CartContext';
import type { MenuItem, Restaurant } from '@/lib/types';

type Props = {
  item: MenuItem;
  restaurant: Restaurant;
};

export function MenuRow({ item, restaurant }: Props) {
  const { quantityOf, add, increment, decrement } = useCart();
  const qty = quantityOf(item.id);

  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          {item.is_popular && (
            <View style={styles.popularBadge}>
              <Star size={9} color={colors.primary[600]} fill={colors.primary[600]} strokeWidth={0} />
              <Text style={styles.popularText}>Popular</Text>
            </View>
          )}
        </View>
        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
      </View>
      <View style={styles.imageCol}>
        <View style={styles.imageWrap}>
          <Image source={{ uri: item.image_url }} style={styles.image} />
          <View style={styles.stepperOverlay}>
            <QuantityStepper
              quantity={qty}
              onIncrement={() => add(item, restaurant)}
              onDecrement={() => decrement(item.id)}
              size="sm"
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  info: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  name: {
    ...typography.h3,
    color: colors.neutral[900],
    fontFamily: 'Sora-SemiBold',
    flexShrink: 1,
  },
  popularBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.primary[50],
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  popularText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primary[700],
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  description: {
    ...typography.bodySmall,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
  },
  price: {
    ...typography.label,
    color: colors.neutral[900],
    fontFamily: 'Inter-SemiBold',
    marginTop: 2,
  },
  imageCol: {
    width: 96,
  },
  imageWrap: {
    position: 'relative',
    width: 96,
    height: 96,
    borderRadius: radius.md,
    overflow: 'visible',
  },
  image: {
    width: 96,
    height: 96,
    borderRadius: radius.md,
    resizeMode: 'cover',
    backgroundColor: colors.neutral[100],
  },
  stepperOverlay: {
    position: 'absolute',
    bottom: -14,
    left: 0,
    right: 0,
    alignItems: 'center',
    ...shadows.card,
  },
});
