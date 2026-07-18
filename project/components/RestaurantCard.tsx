import { useRouter } from 'expo-router';
import { Clock, Truck } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'react-native';
import { StarRating } from '@/components/StarRating';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import type { Restaurant } from '@/lib/types';

type Props = {
  restaurant: Restaurant;
  variant?: 'default' | 'wide';
};

export function RestaurantCard({ restaurant, variant = 'default' }: Props) {
  const router = useRouter();
  const isWide = variant === 'wide';

  return (
    <Pressable
      style={({ pressed }) => [styles.card, isWide && styles.wide, pressed && styles.pressed]}
      onPress={() => router.push(`/restaurant/${restaurant.id}`)}
    >
      <View style={[styles.imageWrap, isWide && styles.imageWrapWide]}>
        <Image source={{ uri: restaurant.image_url }} style={styles.image} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{restaurant.cuisine}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {restaurant.name}
        </Text>
        <Text style={styles.description} numberOfLines={1}>
          {restaurant.description}
        </Text>
        <View style={styles.meta}>
          <StarRating rating={Number(restaurant.rating)} />
          <Text style={styles.dot}>·</Text>
          <Text style={styles.metaText}>{restaurant.review_count}+ reviews</Text>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Clock size={13} color={colors.neutral[500]} />
            <Text style={styles.metaText}>
              {restaurant.delivery_time_min}–{restaurant.delivery_time_max} min
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Truck size={13} color={colors.neutral[500]} />
            <Text style={styles.metaText}>${restaurant.delivery_fee.toFixed(2)}</Text>
          </View>
          <Text style={styles.priceLevel}>
            {'$'.repeat(restaurant.price_level)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.neutral[0],
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadows.card,
  },
  wide: {
    width: 280,
  },
  imageWrap: {
    position: 'relative',
    height: 160,
  },
  imageWrapWide: {
    height: 170,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  badge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: {
    color: colors.neutral[0],
    fontSize: 11,
    fontWeight: '600',
  },
  body: {
    padding: spacing.md,
    gap: 4,
  },
  name: {
    ...typography.h3,
    color: colors.neutral[900],
  },
  description: {
    ...typography.bodySmall,
    color: colors.neutral[500],
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  dot: {
    color: colors.neutral[400],
    fontSize: 12,
  },
  metaText: {
    ...typography.caption,
    color: colors.neutral[500],
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceLevel: {
    ...typography.caption,
    color: colors.primary[600],
    fontWeight: '700',
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.95,
  },
});
