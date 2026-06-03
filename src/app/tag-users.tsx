import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { UserListItem } from '@/components/UserListItem';
import { draftTags } from '@/features/tags/draftTags';
import { searchUsers } from '@/features/tags/api';
import { useTheme } from '@/hooks/use-theme';
import { qk } from '@/lib/queryClient';
import { useAuth } from '@/providers/auth';
import type { Profile } from '@/types/db';

export default function TagUsers() {
  const theme = useTheme();
  const router = useRouter();
  const { session } = useAuth();
  const { x, y } = useLocalSearchParams<{ x: string; y: string }>();
  const [query, setQuery] = useState('');

  const results = useQuery({
    queryKey: qk.userSearch(query),
    queryFn: () => searchUsers(query, session!.user.id),
  });

  function pick(profile: Profile) {
    draftTags.add({
      // One tag per user per post, so the user id is a stable unique key.
      id: profile.id,
      x: Number(x),
      y: Number(y),
      userId: profile.id,
      username: profile.username,
    });
    router.back();
  }

  return (
    <View style={{ flex: 1 }}>
      <TextInput
        style={[styles.search, { backgroundColor: theme.backgroundElement, color: theme.text }]}
        placeholder="Search people…"
        placeholderTextColor={theme.textSecondary}
        autoCapitalize="none"
        autoFocus
        value={query}
        onChangeText={setQuery}
      />
      <FlashList
        data={results.data ?? []}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => <UserListItem profile={item} onPress={() => pick(item)} />}
        ListEmptyComponent={
          results.isLoading ? null : (
            <ThemedText themeColor="textSecondary" style={styles.empty}>
              No users found.
            </ThemedText>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { margin: 16, height: 48, borderRadius: 10, paddingHorizontal: 16, fontSize: 16 },
  empty: { textAlign: 'center', padding: 24 },
});
