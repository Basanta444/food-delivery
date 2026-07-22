import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Image, Alert } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import { LoadingState } from '@/components/LoadingState';
import { Plus, Edit2, Trash2 } from 'lucide-react-native';

export default function AdminRestaurants() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  async function fetchRestaurants() {
    const { data, error } = await supabase.from('restaurants').select('*');
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setRestaurants(data || []);
    }
    setLoading(false);
  }

  if (loading) return <LoadingState />;

  return (
    <View style={styles.screen}>
      <Stack.Screen 
        options={{ 
          title: 'Manage Restaurants',
          headerTitleStyle: { fontFamily: 'Sora-SemiBold' },
          headerStyle: { backgroundColor: colors.neutral[0] },
          headerShadowVisible: false,
          // Adds a "+" button to the top right of the header
          headerRight: () => (
            <Pressable 
              onPress={() => Alert.alert('Coming Soon', 'Form to add a new restaurant')} 
              style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
            >
              <Plus size={24} color={colors.primary[500]} />
            </Pressable>
          )
        }} 
      />

      <FlatList
        data={restaurants}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.image_url }} style={styles.image} />
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.cuisine}>{item.cuisine}</Text>
            </View>
            <View style={styles.actions}>
              <Pressable style={styles.iconBtn} onPress={() => Alert.alert('Edit', `Edit ${item.name}`)}>
                <Edit2 size={18} color={colors.neutral[500]} />
              </Pressable>
              <Pressable style={styles.iconBtn} onPress={() => Alert.alert('Delete', `Delete ${item.name}`)}>
                <Trash2 size={18} color={colors.error[500]} />
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No restaurants found.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.neutral[50] },
  list: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  addBtn: { marginRight: spacing.sm },
  card: { 
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[0], 
    padding: spacing.sm, 
    borderRadius: radius.lg, 
    ...shadows.card,
    gap: spacing.md 
  },
  image: { width: 60, height: 60, borderRadius: radius.md, backgroundColor: colors.neutral[100] },
  info: { flex: 1, gap: 2 },
  name: { ...typography.label, fontFamily: 'Sora-SemiBold', color: colors.neutral[900] },
  cuisine: { ...typography.caption, color: colors.primary[600], fontFamily: 'Inter-Medium' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  iconBtn: { padding: spacing.sm, backgroundColor: colors.neutral[50], borderRadius: radius.md },
  emptyText: { textAlign: 'center', marginTop: spacing.xl, color: colors.neutral[500], ...typography.body },
  pressed: { opacity: 0.7 }
});