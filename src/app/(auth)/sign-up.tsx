import { Link } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/lib/supabase';

export default function SignUp() {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSignUp() {
    setLoading(true);
    setError(null);
    setNotice(null);

    const cleanUsername = username.trim().toLowerCase();
    if (!/^[a-z0-9_.]{3,20}$/.test(cleanUsername)) {
      setError('Username must be 3–20 chars: letters, numbers, _ or .');
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      // Passed to the handle_new_user() trigger to seed the profile row.
      options: { data: { username: cleanUsername } },
    });

    if (error) {
      setError(error.message);
    } else if (!data.session) {
      // Email confirmation is enabled on the project.
      setNotice('Check your email to confirm your account, then sign in.');
    }
    setLoading(false);
  }

  const inputStyle = [styles.input, { backgroundColor: theme.backgroundElement, color: theme.text }];
  const disabled = loading || !email || !password || !username;

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}>
        <ThemedText type="title" style={styles.logo}>
          Quo
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.tagline}>
          Create your account
        </ThemedText>

        <TextInput
          style={inputStyle}
          placeholder="Username"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />
        <TextInput
          style={inputStyle}
          placeholder="Email"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={inputStyle}
          placeholder="Password"
          placeholderTextColor={theme.textSecondary}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error ? (
          <ThemedText type="small" style={styles.error}>
            {error}
          </ThemedText>
        ) : null}
        {notice ? (
          <ThemedText type="small" style={styles.notice}>
            {notice}
          </ThemedText>
        ) : null}

        <Pressable
          style={[styles.button, disabled && styles.buttonDisabled]}
          disabled={disabled}
          onPress={onSignUp}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={styles.buttonText}>Create account</ThemedText>
          )}
        </Pressable>

        <Link href="/(auth)/sign-in" style={styles.link}>
          <ThemedText type="link" themeColor="textSecondary">
            Already have an account? <ThemedText type="linkPrimary">Sign in</ThemedText>
          </ThemedText>
        </Link>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, gap: 12 },
  logo: { textAlign: 'center' },
  tagline: { textAlign: 'center', marginBottom: 12 },
  input: { height: 50, borderRadius: 10, paddingHorizontal: 16, fontSize: 16 },
  button: {
    height: 50,
    borderRadius: 10,
    backgroundColor: '#3c87f7',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  error: { color: '#e5484d' },
  notice: { color: '#30a46c' },
  link: { textAlign: 'center', marginTop: 8 },
});
