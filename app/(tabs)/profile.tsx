import { useRouter } from 'expo-router';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Heart,
  HelpCircle,
  MapPin,
  Settings,
  Star,
  Ticket,
  LogOut,
  Camera,
  UserIcon
} from 'lucide-react-native';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, Alert, ActivityIndicator } from 'react-native';
import { colors, radius, shadows, spacing, typography } from '@/lib/theme';
import { useAuth } from '@/lib/AuthContext';
import { supabase } from '@/lib/supabase';
import { useFavoritesCount } from '@/lib/hooks'; 
import { useState, useEffect } from 'react';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const favoritesCount = useFavoritesCount(user?.id); 
  
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (user?.user_metadata?.avatar_url) {
      setAvatarUrl(user.user_metadata.avatar_url);
    }
  }, [user]);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert('Error', 'Failed to sign out.');
    }
  };

  const changeProfilePicture = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1], 
        quality: 0.5,   
      });

      if (result.canceled) return;

      const imageUri = result.assets[0].uri;
      setUploading(true);

      const ext = imageUri.substring(imageUri.lastIndexOf('.') + 1) || 'jpeg';
      const fileName = `${user?.id}-${Date.now()}.${ext}`;
      
      const response = await fetch(imageUri);
      const blob = await response.blob();

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, blob, {
          contentType: `image/${ext}`,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      });

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      
      if (typeof window !== 'undefined') {
        window.alert('Profile picture updated successfully!');
      } else {
        Alert.alert('Success', 'Profile picture updated!');
      }

    } catch (error: any) {
      if (typeof window !== 'undefined') {
        window.alert(`Error: ${error.message}`);
      } else {
        Alert.alert('Error updating picture', error.message);
      }
    } finally {
      setUploading(false);
    }
  };

  const displayName = user?.user_metadata?.full_name || (user?.email ? user.email.split('@')[0] : 'Foodie User');

  // <-- ADDED: Check if the logged in user is the admin
  const isAdmin = user?.email === 'basantakhadka84@gmail.com';

  // ==========================================
  // GUEST VIEW (If not logged in)
  // ==========================================
  if (!user) {
    return (
      <View style={[styles.screen, { justifyContent: 'center', padding: spacing.xl }]}>
        <View style={styles.guestIconContainer}>
          <UserIcon size={48} color={colors.neutral[400]} />
        </View>
        <Text style={styles.guestTitle}>Welcome to Food Delivery!</Text>
        <Text style={styles.guestSub}>
          Sign in or create an account to manage your profile, view saved addresses, and track orders.
        </Text>
        
        <Pressable
          style={({ pressed }) => [styles.guestButton, pressed && styles.pressed]}
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={styles.guestButtonText}>Sign In / Sign Up</Text>
        </Pressable>
      </View>
    );
  }
  // ==========================================

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.profileCard}>
          <Pressable onPress={changeProfilePicture} style={styles.avatarWrap} disabled={uploading}>
            <Image
              source={{
                uri: avatarUrl || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
              }}
              style={[styles.avatar, uploading && { opacity: 0.5 }]}
            />
            
            {uploading ? (
              <View style={styles.editBadge}>
                 <ActivityIndicator size="small" color="#fff" />
              </View>
            ) : (
              <View style={styles.editBadge}>
                <Camera size={14} color="#fff" />
              </View>
            )}
          </Pressable>

          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{displayName}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            
            <View style={styles.profileStats}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>0</Text>
                <Text style={styles.statLabel}>Orders</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={styles.statValue}>{favoritesCount}</Text> 
                <Text style={styles.statLabel}>Favorites</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.stat}>
                <Text style={styles.statValue}>5.0</Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.promoCard}>
          <View style={styles.promoLeft}>
            <View style={styles.promoIcon}>
              <Ticket size={20} color={colors.neutral[0]} strokeWidth={2.5} />
            </View>
            <View style={styles.promoInfo}>
              <Text style={styles.promoTitle}>First order, 30% off</Text>
              <Text style={styles.promoSub}>Use code WELCOME30 at checkout</Text>
            </View>
          </View>
          <ChevronRight size={18} color={colors.neutral[0]} />
        </View>

        {/* <-- ADDED: Admin Section (Only visible to the admin email) --> */}
        {isAdmin && (
          <Section title="Admin Controls">
            <Row 
              icon={Settings} 
              label="Admin Dashboard" 
              sub="Manage orders and restaurants" 
              onPress={() => router.push('/(admin)/dashboard')} 
            />
          </Section>
        )}

        <Section title="Account">
          <Row icon={MapPin} label="Saved addresses" sub="Kathmandu, Nepal" onPress={() => router.push('/settings')} />
          <Row icon={CreditCard} label="Payment methods" sub="Visa •••• 4242" onPress={() => router.push('/settings')} />
          <Row icon={Heart} label="Favorite restaurants" sub={`${favoritesCount} saved`} onPress={() => router.push('/search')} />
        </Section>

        <Section title="Preferences">
          <Row icon={Bell} label="Notifications" sub="Push & email alerts" onPress={() => router.push('/settings')} />
          <Row icon={Star} label="Rate the app" sub="Tell us what you think" onPress={() => router.push('/settings')} />
          <Row icon={Settings} label="App settings" sub="Theme, language" onPress={() => router.push('/settings')} />
        </Section>

        <Section title="Support">
          <Row icon={HelpCircle} label="Help center" sub="FAQs & contact us" onPress={() => router.push('/settings')} />
          <Row icon={LogOut} label="Sign out" sub="You can sign back in anytime" onPress={handleSignOut} danger />
        </Section>

        <Text style={styles.version}>Version 1.0.0</Text>
        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function Row({
  icon: Icon,
  label,
  sub,
  onPress,
  danger,
}: {
  icon: typeof Bell;
  label: string;
  sub: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Icon size={18} color={danger ? colors.error[500] : colors.primary[600]} />
      </View>
      <View style={styles.rowInfo}>
        <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
        <Text style={styles.rowSub}>{sub}</Text>
      </View>
      <ChevronRight size={18} color={colors.neutral[300]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.neutral[50] },
  header: { paddingHorizontal: spacing.md, paddingTop: spacing.lg + 28, paddingBottom: spacing.md, backgroundColor: colors.neutral[0], borderBottomColor: colors.neutral[100], borderBottomWidth: 1 },
  title: { ...typography.h1, color: colors.neutral[900], fontFamily: 'Sora-Bold' },
  content: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
  
  guestIconContainer: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.neutral[200], alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: spacing.lg },
  guestTitle: { ...typography.h2, fontFamily: 'Sora-Bold', color: colors.neutral[900], textAlign: 'center', marginBottom: spacing.sm },
  guestSub: { ...typography.body, fontFamily: 'Inter-Regular', color: colors.neutral[500], textAlign: 'center', marginBottom: spacing.xl, paddingHorizontal: spacing.md },
  guestButton: { backgroundColor: colors.primary[500], paddingVertical: spacing.md, borderRadius: radius.lg, alignItems: 'center', marginHorizontal: spacing.xl },
  guestButtonText: { ...typography.label, color: colors.neutral[0], fontFamily: 'Inter-SemiBold' },

  profileCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.neutral[0], borderRadius: radius.xl, padding: spacing.md, borderWidth: 1, borderColor: colors.neutral[100], ...shadows.card },
  avatarWrap: { position: 'relative' },
  avatar: { width: 72, height: 72, borderRadius: 36, resizeMode: 'cover', backgroundColor: colors.neutral[100] },
  editBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: colors.primary[500], width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.neutral[0] },
  profileInfo: { flex: 1, gap: 2 },
  profileName: { ...typography.h2, color: colors.neutral[900], fontFamily: 'Sora-Bold' },
  profileEmail: { ...typography.bodySmall, color: colors.neutral[500], fontFamily: 'Inter-Regular' },
  profileStats: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, gap: spacing.sm },
  stat: { alignItems: 'center', gap: 1 },
  statValue: { ...typography.h3, color: colors.neutral[900], fontFamily: 'Sora-SemiBold' },
  statLabel: { fontSize: 10, color: colors.neutral[400], fontFamily: 'Inter-Regular', textTransform: 'uppercase', letterSpacing: 0.4 },
  statDivider: { width: 1, height: 24, backgroundColor: colors.neutral[200] },
  promoCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.primary[500], paddingHorizontal: spacing.md, paddingVertical: spacing.md, borderRadius: radius.lg, ...shadows.elevated },
  promoLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  promoIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  promoInfo: { flex: 1, gap: 2 },
  promoTitle: { ...typography.label, color: colors.neutral[0], fontFamily: 'Sora-SemiBold' },
  promoSub: { fontSize: 12, color: 'rgba(255,255,255,0.9)', fontFamily: 'Inter-Regular' },
  section: { gap: spacing.sm + 2 },
  sectionTitle: { ...typography.label, color: colors.neutral[500], fontFamily: 'Inter-SemiBold', textTransform: 'uppercase', letterSpacing: 0.6 },
  sectionBody: { backgroundColor: colors.neutral[0], borderRadius: radius.lg, borderWidth: 1, borderColor: colors.neutral[100], overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, borderBottomColor: colors.neutral[100], borderBottomWidth: 1 },
  rowIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.primary[50], alignItems: 'center', justifyContent: 'center' },
  rowIconDanger: { backgroundColor: colors.error[50] },
  rowInfo: { flex: 1, gap: 1 },
  rowLabel: { ...typography.label, color: colors.neutral[900], fontFamily: 'Inter-SemiBold' },
  rowLabelDanger: { color: colors.error[600] },
  rowSub: { ...typography.caption, color: colors.neutral[400], fontFamily: 'Inter-Regular' },
  version: { ...typography.caption, color: colors.neutral[400], fontFamily: 'Inter-Regular', textAlign: 'center', marginTop: spacing.sm },
  pressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
});