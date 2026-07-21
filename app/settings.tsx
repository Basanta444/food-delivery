import { useState } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, Pressable } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { ArrowLeft, Bell, Moon, Globe, Shield, ChevronRight } from 'lucide-react-native';
import { colors, radius, spacing, typography } from '@/lib/theme';

export default function SettingsScreen() {
  const router = useRouter();
  
  // Local state for our toggle switches
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <View style={styles.screen}>
      <Stack.Screen 
        options={{
          headerShown: true,
          title: 'Settings',
          headerTitleStyle: {
            fontFamily: 'Sora-Bold',
            color: colors.neutral[900],
          },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.neutral[50] },
          headerLeft: () => (
            <Pressable onPress={() => router.back()} style={{ padding: 8, marginLeft: -8 }}>
              <ArrowLeft size={24} color={colors.neutral[900]} />
            </Pressable>
          ),
        }} 
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        {/* APP PREFERENCES */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowIcon}>
                <Globe size={20} color={colors.primary[600]} />
              </View>
              <Text style={styles.rowLabel}>Region & Language</Text>
              <View style={styles.rowRight}>
                <Text style={styles.rowValue}>Nepal (EN)</Text>
                <ChevronRight size={18} color={colors.neutral[300]} />
              </View>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.row}>
              <View style={styles.rowIcon}>
                <Moon size={20} color={colors.primary[600]} />
              </View>
              <Text style={styles.rowLabel}>Dark Mode</Text>
              <Switch 
                value={darkMode} 
                onValueChange={setDarkMode}
                trackColor={{ false: colors.neutral[200], true: colors.primary[500] }}
                thumbColor={colors.neutral[0]}
              />
            </View>
          </View>
        </View>

        {/* NOTIFICATIONS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.rowIcon}>
                <Bell size={20} color={colors.primary[600]} />
              </View>
              <Text style={styles.rowLabel}>Push Notifications</Text>
              <Switch 
                value={pushEnabled} 
                onValueChange={setPushEnabled}
                trackColor={{ false: colors.neutral[200], true: colors.primary[500] }}
                thumbColor={colors.neutral[0]}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <View style={[styles.rowIcon, { backgroundColor: 'transparent' }]} />
              <Text style={styles.rowLabel}>Email Promotional Offers</Text>
              <Switch 
                value={emailEnabled} 
                onValueChange={setEmailEnabled}
                trackColor={{ false: colors.neutral[200], true: colors.primary[500] }}
                thumbColor={colors.neutral[0]}
              />
            </View>
          </View>
        </View>

        {/* PRIVACY & SECURITY */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          <View style={styles.card}>
            <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <View style={styles.rowIcon}>
                <Shield size={20} color={colors.primary[600]} />
              </View>
              <Text style={styles.rowLabel}>Privacy Policy</Text>
              <ChevronRight size={18} color={colors.neutral[300]} />
            </Pressable>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.neutral[50],
  },
  content: {
    padding: spacing.md,
    gap: spacing.lg,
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
    marginLeft: 4,
  },
  card: {
    backgroundColor: colors.neutral[0],
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.neutral[100],
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 60,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  rowLabel: {
    flex: 1,
    ...typography.body,
    color: colors.neutral[900],
    fontFamily: 'Inter-Medium',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  rowValue: {
    ...typography.bodySmall,
    color: colors.neutral[500],
    fontFamily: 'Inter-Regular',
  },
  divider: {
    height: 1,
    backgroundColor: colors.neutral[100],
    marginLeft: spacing.xl + 20, // aligns with text
  },
  pressed: {
    backgroundColor: colors.neutral[50],
  }
});