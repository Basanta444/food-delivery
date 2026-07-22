import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Users, ShoppingBag, Store, ChevronRight, Settings } from 'lucide-react-native';
import { colors, spacing, radius, typography, shadows } from '@/lib/theme';

export default function AdminDashboard() {
  const router = useRouter();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome back, Admin 👋</Text>
        <Text style={styles.subtitle}>Here is what's happening today.</Text>
      </View>

      {/* Stats Overview */}
      <View style={styles.statsGrid}>
        <StatCard title="Total Users" value="124" icon={Users} iconColor={colors.primary[500]} />
        <StatCard title="Today's Orders" value="18" icon={ShoppingBag} iconColor="#10B981" />
        <StatCard title="Restaurants" value="12" icon={Store} iconColor="#F59E0B" />
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>

      {/* Action Buttons */}
      <View style={styles.actionList}>
        <ActionRow 
          icon={ShoppingBag} 
          title="Manage Orders" 
          subtitle="View and update active orders" 
          // <-- UPDATED: Now goes to your new orders page!
          onPress={() => router.push('/(admin)/orders')} 
        />
        <ActionRow 
          icon={Store} 
          title="Manage Restaurants" 
          subtitle="Add or edit restaurant details" 
          onPress={() => router.push('/(admin)/restaurants')} // We will build this next!
        />
        <ActionRow 
          icon={Users} 
          title="Manage Users" 
          subtitle="View customer accounts" 
          onPress={() => router.push('/(admin)/users')} // We will build this later
        />
        <ActionRow 
          icon={Settings} 
          title="App Settings" 
          subtitle="Configure delivery fees and rules" 
          onPress={() => console.log('Go to settings')} 
        />
      </View>
      
    </ScrollView>
  );
}

// --- Helper Components ---

function StatCard({ title, value, icon: Icon, iconColor }: any) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.iconWrap, { backgroundColor: iconColor + '20' }]}>
        <Icon size={24} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

function ActionRow({ icon: Icon, title, subtitle, onPress }: any) {
  return (
    <Pressable style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.actionIconWrap}>
        <Icon size={20} color={colors.neutral[700]} />
      </View>
      <View style={styles.actionTextWrap}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
      <ChevronRight size={20} color={colors.neutral[300]} />
    </Pressable>
  );
}

// --- Styles ---

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.neutral[50] },
  content: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.xl },
  header: { gap: spacing.xs, marginTop: spacing.sm },
  welcomeText: { ...typography.h1, fontFamily: 'Sora-Bold', color: colors.neutral[900] },
  subtitle: { ...typography.body, color: colors.neutral[500] },
  
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' },
  statCard: { 
    width: '47%', 
    backgroundColor: colors.neutral[0], 
    padding: spacing.md, 
    borderRadius: radius.lg, 
    ...shadows.card,
    gap: spacing.sm 
  },
  iconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  statValue: { ...typography.h2, fontFamily: 'Sora-Bold', color: colors.neutral[900] },
  statTitle: { ...typography.caption, color: colors.neutral[500], fontFamily: 'Inter-Medium' },

  sectionTitle: { ...typography.h3, fontFamily: 'Sora-SemiBold', color: colors.neutral[900], marginBottom: -spacing.sm },
  
  actionList: { backgroundColor: colors.neutral[0], borderRadius: radius.lg, ...shadows.card, overflow: 'hidden' },
  actionRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.neutral[100] },
  actionIconWrap: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.neutral[100], alignItems: 'center', justifyContent: 'center' },
  actionTextWrap: { flex: 1, gap: 2 },
  actionTitle: { ...typography.label, fontFamily: 'Inter-SemiBold', color: colors.neutral[900] },
  actionSubtitle: { ...typography.caption, color: colors.neutral[500] },
  
  pressed: { opacity: 0.7, backgroundColor: colors.neutral[50] }
});