import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Stack } from 'expo-router';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import { UserIcon } from 'lucide-react-native';

const DUMMY_USERS = [
  { id: '1', name: 'Basanta Khadka', email: 'basantakhadka84@gmail.com', role: 'Admin' },
  { id: '2', name: 'John Doe', email: 'john.doe@example.com', role: 'User' },
  { id: '3', name: 'Jane Smith', email: 'jane.smith@example.com', role: 'User' },
];

export default function AdminUsers() {
  return (
    <View style={styles.screen}>
      <Stack.Screen 
        options={{ 
          title: 'Manage Users',
          headerTitleStyle: { fontFamily: 'Sora-SemiBold' },
          headerStyle: { backgroundColor: colors.neutral[0] },
          headerShadowVisible: false,
        }} 
      />

      <FlatList
        data={DUMMY_USERS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.avatar}>
              <UserIcon size={20} color={colors.neutral[500]} />
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.email}>{item.email}</Text>
            </View>
            <View style={[styles.badge, item.role === 'Admin' && styles.adminBadge]}>
              <Text style={[styles.badgeText, item.role === 'Admin' && styles.adminBadgeText]}>
                {item.role}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.neutral[50] },
  list: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  card: { 
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral[0], 
    padding: spacing.md, 
    borderRadius: radius.lg, 
    ...shadows.card,
    gap: spacing.md 
  },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.neutral[100], alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 2 },
  name: { ...typography.label, fontFamily: 'Sora-SemiBold', color: colors.neutral[900] },
  email: { ...typography.caption, color: colors.neutral[500], fontFamily: 'Inter-Regular' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: colors.neutral[100] },
  badgeText: { fontSize: 11, fontFamily: 'Inter-SemiBold', color: colors.neutral[600], letterSpacing: 0.5 },
  adminBadge: { backgroundColor: colors.primary[50] },
  adminBadgeText: { color: colors.primary[600] }
});