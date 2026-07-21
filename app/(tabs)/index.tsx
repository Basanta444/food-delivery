import { useRouter } from 'expo-router';
import { ChevronRight, MapPin, Search, Bell } from 'lucide-react-native';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RestaurantCard } from '@/components/RestaurantCard';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ErrorState';
import { useCategories, useRestaurants } from '@/lib/hooks';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import { useAuth } from '@/lib/AuthContext'; // <-- ADDED: Import Auth

export default function HomeScreen() {
  const router = useRouter();
  const { data: restaurants, loading: rLoading, error: rError } = useRestaurants();
  const { data: categories, loading: cLoading, error: cError } = useCategories();
  
  // <-- ADDED: Get current user
  const { user } = useAuth(); 

  // <-- ADDED: Helper to format email into a nice name (Same as profile)
  const displayName = user?.email 
    ? user.email.split('@')[0].replace('.', ' ').replace(/\b\w/g, l => l.toUpperCase()) 
    : 'Guest';

  // <-- ADDED: Get dynamic greeting based on time of day
  const hour = new Date().getHours();
  const greetingTime = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';

  const featured = restaurants.filter((r) => r.is_featured);
  const popular = restaurants.filter((r) => r.is_popular);

  const isLoading = rLoading || cLoading;
  const error = rError ?? cError;

  return (
    <View style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.locationRow}>
            <MapPin size={18} color={colors.primary[600]} fill={colors.primary[600]} />
            <View style={styles.locationText}>
              <Text style={styles.locationLabel}>Deliver to</Text>
              {/* <-- UPDATED: Changed Location to Nepal */}
              <Text style={styles.locationValue}>Kathmandu, Nepal</Text> 
            </View>
          </View>
          <Pressable style={styles.bell} onPress={() => router.push('/orders')}>
            <Bell size={20} color={colors.neutral[700]} />
          </Pressable>
        </View>

        <View style={styles.greeting}>
          {/* <-- UPDATED: Dynamic greeting and Name */}
          <Text style={styles.greetingHi}>Good {greetingTime}, {displayName} 👋</Text>
          <Text style={styles.greetingSub}>Hungry? Let's get you fed.</Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.searchBar, pressed && styles.pressed]}
          onPress={() => router.push('/search')}
        >
            <Search size={18} color={colors.neutral[400]} />
            <Text style={styles.searchPlaceholder}>Search restaurants or dishes</Text>
        </Pressable>

        <Section title="Categories">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {categories.map((cat) => (
              <Pressable
                key={cat.id}
                style={({ pressed }) => [styles.categoryCard, pressed && styles.pressed]}
                onPress={() => router.push(`/search?cuisine=${encodeURIComponent(cat.name)}`)}
              >
                <View style={styles.categoryImageWrap}>
                  <Image source={{ uri: cat.image_url }} style={styles.categoryImage} />
                </View>
                <Text style={styles.categoryName}>{cat.name}</Text>
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Section>

        <Section title="Featured" actionLabel="See all" onAction={() => router.push('/search')}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {featured.map((r) => (
              <View key={r.id} style={styles.hCard}>
                <RestaurantCard restaurant={r} variant="wide" />
              </View>
            ))}
          </ScrollView>
        </Section>

        <Section title="Popular near you" actionLabel="See all" onAction={() => router.push('/search')}>
          <View style={styles.list}>
            {popular.map((r) => (
              <View key={r.id} style={styles.vCard}>
                <RestaurantCard restaurant={r} />
              </View>
            ))}
          </View>
        </Section>

        <View style={styles.footer} />
      </ScrollView>

      {isLoading && restaurants.length === 0 && <LoadingState />}
      {error && !isLoading && <ErrorState message={error} />}
    </View>
  );
}

function Section({
  title,
  actionLabel,
  onAction,
  children,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {actionLabel && (
          <Pressable style={({ pressed }) => [pressed && styles.pressed]} onPress={onAction}>
            <View style={styles.seeAllRow}>
              <Text style={styles.seeAll}>{actionLabel}</Text>
              <ChevronRight size={16} color={colors.primary[600]} />
            </View>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  // ... Styles remain unchanged to keep your design exactly as it was
  screen: { flex: 1, backgroundColor: colors.neutral[50] },
  content: { paddingHorizontal: spacing.md, paddingTop: spacing.lg + 28, paddingBottom: spacing.xxl, gap: spacing.lg, flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  locationText: { gap: 1 },
  locationLabel: { ...typography.caption, color: colors.neutral[400], fontFamily: 'Inter-Regular' },
  locationValue: { ...typography.label, color: colors.neutral[900], fontFamily: 'Inter-SemiBold' },
  bell: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.neutral[0], alignItems: 'center', justifyContent: 'center', ...shadows.card },
  greeting: { gap: 2 },
  greetingHi: { ...typography.h1, color: colors.neutral[900], fontFamily: 'Sora-Bold' },
  greetingSub: { ...typography.body, color: colors.neutral[500], fontFamily: 'Inter-Regular' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.neutral[0], paddingHorizontal: spacing.md, height: 52, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.neutral[200] },
  searchPlaceholder: { ...typography.body, color: colors.neutral[400], fontFamily: 'Inter-Regular' },
  section: { gap: spacing.md },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { ...typography.h2, color: colors.neutral[900], fontFamily: 'Sora-Bold' },
  seeAllRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAll: { ...typography.label, color: colors.primary[600], fontFamily: 'Inter-SemiBold' },
  hScroll: { gap: spacing.md, paddingHorizontal: 0, paddingEnd: spacing.md },
  hCard: { width: 280 },
  list: { gap: spacing.md },
  vCard: {},
  categoryCard: { alignItems: 'center', width: 96, gap: 6 },
  categoryImageWrap: { width: 80, height: 80, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.neutral[100], ...shadows.card },
  categoryImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  categoryName: { ...typography.caption, color: colors.neutral[800], fontFamily: 'Inter-SemiBold' },
  categoryIcon: { fontSize: 16, marginTop: -2 },
  footer: { height: spacing.xl },
  pressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
});