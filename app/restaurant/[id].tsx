import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { ArrowLeft, Clock, Heart, MapPin, Share, Truck } from 'lucide-react-native';
import { useMemo } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MenuRow } from '@/components/MenuRow';
import { StarRating } from '@/components/StarRating';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ErrorState';
import { EmptyState } from '@/components/EmptyState';
import { useMenuItems, useRestaurant, useFavoriteStatus } from '@/lib/hooks';
import { useAuth } from '@/lib/AuthContext';
import { useCart } from '@/lib/cart/CartContext';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';

export default function RestaurantScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  
  const { data: restaurant, loading, error } = useRestaurant(id);
  const { data: menuItems, loading: menuLoading } = useMenuItems(id);
  const { count, subtotal } = useCart();
  
  // Real database hook for favorites
  const { isFavorite: liked, toggleFavorite: setLiked } = useFavoriteStatus(id, user?.id);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof menuItems>();
    menuItems.forEach((item) => {
      const arr = map.get(item.category) ?? [];
      arr.push(item);
      map.set(item.category, arr);
    });
    return Array.from(map.entries());
  }, [menuItems]);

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
  if (!restaurant) {
    return (
      <View style={styles.screen}>
        <EmptyState title="Restaurant not found" subtitle="It may have been removed." />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.hero}>
          <Image source={{ uri: restaurant.image_url }} style={styles.heroImage} />
          <View style={styles.heroOverlay} />
          <View style={styles.heroActions}>
            <Pressable
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
              onPress={() => router.back()}
            >
              <ArrowLeft size={20} color={colors.neutral[900]} />
            </Pressable>
            <View style={styles.heroActionsRight}>
              <Pressable style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}>
                <Share size={18} color={colors.neutral[900]} />
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
                onPress={() => setLiked()}
              >
                <Heart
                  size={20}
                  color={liked ? colors.error[500] : colors.neutral[900]}
                  fill={liked ? colors.error[500] : 'transparent'}
                />
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.titleBlock}>
            <Text style={styles.name}>{restaurant.name}</Text>
            <Text style={styles.cuisine}>{restaurant.cuisine}</Text>
          </View>
          <Text style={styles.description}>{restaurant.description}</Text>

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <StarRating rating={Number(restaurant.rating)} size={16} />
              <Text style={styles.statSub}>{restaurant.review_count}+ reviews</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Clock size={16} color={colors.neutral[700]} />
              <Text style={styles.statText}>
                {restaurant.delivery_time_min}–{restaurant.delivery_time_max} min
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Truck size={16} color={colors.neutral[700]} />
              <Text style={styles.statText}>${restaurant.delivery_fee.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.locationCard}>
            <MapPin size={18} color={colors.primary[600]} fill={colors.primary[600]} />
            <Text style={styles.locationText} numberOfLines={1}>
              Kathmandu, Nepal
            </Text>
          </View>

          <Text style={styles.menuTitle}>Menu</Text>
          {menuLoading && menuItems.length === 0 ? (
            <LoadingState />
          ) : grouped.length === 0 ? (
            <Text style={styles.emptyMenu}>No menu items available.</Text>
          ) : (
            grouped.map(([category, items]) => (
              <View key={category} style={styles.section}>
                <Text style={styles.sectionTitle}>{category}</Text>
                <View style={styles.sectionBody}>
                  {items.map((item) => (
                    <MenuRow key={item.id} item={item} restaurant={restaurant} />
                  ))}
                </View>
              </View>
            ))
          )}
          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {count > 0 && (
        <View style={styles.floatingBar}>
          <View style={styles.floatingInfo}>
            <Text style={styles.floatingCount}>{count} items</Text>
            <Text style={styles.floatingSubtotal}>${subtotal.toFixed(2)}</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.floatingBtn, pressed && styles.pressed]}
            onPress={() => router.push('/cart')}
          >
            <Text style={styles.floatingBtnText}>View cart</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.neutral[0],
  },
  content: {
    flexGrow: 1,
  },
  hero: {
    position: 'relative',
    height: 260,
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  heroActions: {
    position: 'absolute',
    top: 48,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroActionsRight: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.neutral[0],
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  body: {
    backgroundColor: colors.neutral[0],
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    marginTop: -24,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  titleBlock: {
    gap: 4,
  },
  name: {
    ...typography.h1,
    color: colors.neutral[900],
    fontFamily: 'Sora-Bold',
  },
  cuisine: {
    ...typography.bodySmall,
    color: colors.primary[600],
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  description: {
    ...typography.body,
    color: colors.neutral[600],
    fontFamily: 'Inter-Regular',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.neutral[50],
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[100],
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.neutral[200],
  },
  statText: {
    ...typography.bodySmall,
    color: colors.neutral[700],
    fontFamily: 'Inter-SemiBold',
  },
  statSub: {
    ...typography.caption,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary[50],
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
  },
  locationText: {
    ...typography.bodySmall,
    color: colors.neutral[800],
    fontFamily: 'Inter-Medium',
    flex: 1,
  },
  menuTitle: {
    ...typography.h2,
    color: colors.neutral[900],
    fontFamily: 'Sora-Bold',
    marginTop: spacing.sm,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.neutral[500],
    fontFamily: 'Inter-SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sectionBody: {
    backgroundColor: colors.neutral[0],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[100],
    paddingHorizontal: spacing.md,
  },
  emptyMenu: {
    ...typography.body,
    color: colors.neutral[500],
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  floatingBar: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.md,
    right: spacing.md,
    backgroundColor: colors.neutral[900],
    borderRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.floating,
  },
  floatingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  floatingCount: {
    ...typography.label,
    color: colors.neutral[0],
    fontFamily: 'Inter-SemiBold',
  },
  floatingSubtotal: {
    ...typography.h3,
    color: colors.neutral[0],
    fontFamily: 'Sora-Bold',
  },
  floatingBtn: {
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md - 2,
    borderRadius: radius.lg,
  },
  floatingBtnText: {
    ...typography.button,
    color: colors.neutral[0],
    fontFamily: 'Sora-Bold',
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});