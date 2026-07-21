import { useLocalSearchParams } from 'expo-router';
import { Search as SearchIcon, SlidersHorizontal, X } from 'lucide-react-native';
import { useMemo, useState, useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { RestaurantCard } from '@/components/RestaurantCard';
import { EmptyState } from '@/components/EmptyState';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ErrorState';
import { useCategories, useRestaurants } from '@/lib/hooks';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';

export default function SearchScreen() {
  const params = useLocalSearchParams<{ cuisine?: string }>();
  const { data: restaurants, loading, error } = useRestaurants();
  const { data: categories } = useCategories();
  const [query, setQuery] = useState('');
  const [activeCuisine, setActiveCuisine] = useState<string | null>(params.cuisine ?? null);
  const [sortBy, setSortBy] = useState<'recommended' | 'rating' | 'delivery'>('recommended');

  // Fix 1: Properly watch URL params for category changes
  useEffect(() => {
    if (params.cuisine) {
      setActiveCuisine(params.cuisine);
    }
  }, [params.cuisine]);

  const cuisines = useMemo(() => {
    const set = new Set<string>();
    restaurants.forEach((r) => set.add(r.cuisine));
    categories.forEach((c) => set.add(c.name));
    return Array.from(set);
  }, [restaurants, categories]);

  const filtered = useMemo(() => {
    let list = restaurants;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.cuisine.toLowerCase().includes(q),
      );
    }
    if (activeCuisine) {
      list = list.filter((r) => r.cuisine === activeCuisine);
    }
    if (sortBy === 'rating') {
      list = [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
    } else if (sortBy === 'delivery') {
      list = [...list].sort((a, b) => a.delivery_time_min - b.delivery_time_min);
    }
    return list;
  }, [restaurants, query, activeCuisine, sortBy]);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Search</Text>
        <View style={styles.searchRow}>
          <View style={styles.searchWrap}>
            <SearchIcon size={18} color={colors.neutral[400]} />
            <TextInput
              style={styles.input}
              placeholder="Restaurants, cuisines, dishes"
              placeholderTextColor={colors.neutral[400]}
              value={query}
              onChangeText={setQuery}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <X size={16} color={colors.neutral[400]} />
              </Pressable>
            )}
          </View>
          <Pressable style={({ pressed }) => [styles.filterBtn, pressed && styles.pressed]}>
            <SlidersHorizontal size={18} color={colors.neutral[700]} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        style={{ flexGrow: 0, flexShrink: 0 }} // Fix 2: Prevent ScrollView from growing vertically
      >
        <Chip
          label="All"
          active={activeCuisine === null}
          onPress={() => setActiveCuisine(null)}
        />
        {cuisines.map((c) => (
          <Chip
            key={c}
            label={c}
            active={activeCuisine === c}
            onPress={() => setActiveCuisine((prev) => (prev === c ? null : c))}
          />
        ))}
      </ScrollView>

      <View style={styles.sortRow}>
        <Text style={styles.resultCount}>{filtered.length} restaurants</Text>
        <View style={styles.sortOptions}>
          {(['recommended', 'rating', 'delivery'] as const).map((s) => (
            <Pressable
              key={s}
              style={({ pressed }) => [
                styles.sortChip,
                sortBy === s && styles.sortChipActive,
                pressed && styles.pressed,
              ]}
              onPress={() => setSortBy(s)}
            >
              <Text
                style={[styles.sortChipText, sortBy === s && styles.sortChipTextActive]}
              >
                {s === 'recommended' ? 'Recommended' : s === 'rating' ? 'Top rated' : 'Fastest'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {loading && filtered.length === 0 ? (
        <View style={{ flex: 1 }}>
          <LoadingState />
        </View>
      ) : error ? (
        <View style={{ flex: 1 }}>
          <ErrorState message={error} />
        </View>
      ) : filtered.length === 0 ? (
        <View style={{ flex: 1 }}>
          <EmptyState
            title="No restaurants found"
            subtitle="Try a different search or filter."
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          style={{ flex: 1 }} // Fix 3: Force List to take up all remaining bottom space
        >
          {filtered.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
          <View style={{ height: spacing.xxl }} />
        </ScrollView>
      )}
    </View>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.neutral[50],
  },
  header: {
    backgroundColor: colors.neutral[0],
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg + 28,
    paddingBottom: spacing.md,
    gap: spacing.md,
    borderBottomColor: colors.neutral[100],
    borderBottomWidth: 1,
  },
  title: {
    ...typography.h1,
    color: colors.neutral[900],
    fontFamily: 'Sora-Bold',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.neutral[50],
    paddingHorizontal: spacing.md,
    height: 50,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.neutral[900],
    fontFamily: 'Inter-Regular',
    paddingVertical: 0,
  },
  filterBtn: {
    width: 50,
    height: 50,
    borderRadius: radius.lg,
    backgroundColor: colors.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  chips: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    alignItems: 'center', // Fix 4: Force items to stay centered and prevent cross-axis stretching
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.neutral[0],
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  chipActive: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  chipText: {
    ...typography.label,
    color: colors.neutral[700],
    fontFamily: 'Inter-SemiBold',
  },
  chipTextActive: {
    color: colors.neutral[0],
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  resultCount: {
    ...typography.bodySmall,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
  },
  sortOptions: {
    flexDirection: 'row',
    gap: 6,
  },
  sortChip: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.neutral[0],
    borderWidth: 1,
    borderColor: colors.neutral[200],
  },
  sortChipActive: {
    backgroundColor: colors.neutral[900],
    borderColor: colors.neutral[900],
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.neutral[600],
    fontFamily: 'Inter-SemiBold',
  },
  sortChipTextActive: {
    color: colors.neutral[0],
  },
  list: {
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
});