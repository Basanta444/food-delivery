import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { supabase } from '@/lib/supabase';
import { Link } from 'expo-router';
import { colors, spacing, radius } from '@/lib/theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function signInWithEmail() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert('Error', error.message);
    setLoading(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome Back</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      
      <TouchableOpacity style={styles.button} onPress={signInWithEmail} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
      </TouchableOpacity>

      <Link href={"/(auth)/signup" as any} asChild>
        <TouchableOpacity style={styles.linkButton}>
          <Text style={styles.linkText}>Don't have an account? Sign up</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.neutral[0] },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: spacing.xl, textAlign: 'center', fontFamily: 'Sora-Bold' },
  input: { borderWidth: 1, borderColor: colors.neutral[200], padding: spacing.lg, borderRadius: radius.md, marginBottom: spacing.md, fontFamily: 'Inter-Regular' },
  button: { backgroundColor: colors.primary[500], padding: spacing.lg, borderRadius: radius.md, alignItems: 'center', marginTop: spacing.sm },
  buttonText: { color: 'white', fontWeight: 'bold', fontFamily: 'Inter-SemiBold' },
  linkButton: { marginTop: spacing.lg, alignItems: 'center' },
  linkText: { color: colors.primary[600], fontFamily: 'Inter-Medium' }
});