import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { supabase } from '@/lib/supabase';
import { Link } from 'expo-router';
import { colors, spacing, radius } from '@/lib/theme';

export default function SignUp() {
  const [fullName, setFullName] = useState(''); // <-- Added state for Full Name
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function signUpWithEmail() {
    // Basic validation
    if (!fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name.');
      return;
    }

    setLoading(true);
    
    // Pass full_name to Supabase user metadata
    const { error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: {
          full_name: fullName,
        }
      }
    });
    
    if (error) {
      Alert.alert('Error', error.message);
    } else {
      Alert.alert('Success', 'Account created! You can now log in.');
    }
    setLoading(false);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      
      {/* <-- Added Full Name Input --> */}
      <TextInput
        style={styles.input}
        placeholder="Full Name (e.g. Basanta Khadka)"
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
      />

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
      
      <TouchableOpacity style={styles.button} onPress={signUpWithEmail} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Signing up...' : 'Sign Up'}</Text>
      </TouchableOpacity>

      {/* Link back to the Login page */}
      <Link href={"/(auth)/login" as any} asChild>
        <TouchableOpacity style={styles.linkButton}>
          <Text style={styles.linkText}>Already have an account? Sign in</Text>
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