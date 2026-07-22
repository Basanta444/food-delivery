import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/lib/AuthContext';
import { View, ActivityIndicator } from 'react-native';
import { colors } from '@/lib/theme';

export default function AdminLayout() {
  const { user, initialized } = useAuth();

  // Show a loading spinner while Supabase checks the user's session
  if (!initialized) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary[500]} />
      </View>
    );
  }

  // SECURITY CHECK: Replace this with your actual admin email!
  // Alternatively, you can check user.user_metadata.role === 'admin' if you set that up in Supabase
  const isAdmin = user?.email === 'basantakhadka84@gmail.com'; 

  // If there is no user, or the user is NOT an admin, redirect them to the regular home page
  if (!user || !isAdmin) {
    return <Redirect href="/(tabs)" />;
  }

  // If they are an admin, show the Admin Stack
  return (
    <Stack screenOptions={{ 
      headerStyle: { backgroundColor: colors.neutral[0] },
      headerTitleStyle: { fontFamily: 'Sora-SemiBold' },
      headerShadowVisible: false,
    }}>
      <Stack.Screen 
        name="dashboard" 
        options={{ 
          title: 'Admin Dashboard',
          headerTitleAlign: 'center',
        }} 
      />
    </Stack>
  );
}