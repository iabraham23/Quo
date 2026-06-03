import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { PostGrid } from '@/components/PostGrid';
import { ThemedText } from '@/components/themed-text';
import { getUserPosts } from '@/features/posts/api';
import { getProfile } from '@/features/profiles/api';
import { getTaggedPosts } from '@/features/tags/api';
import { useTheme } from '@/hooks/use-theme';
import { qk } from '@/lib/queryClient';
import { useAuth } from '@/providers/auth';

type Tab = 'posts' | 'tagged';

export function ProfileView({ userId }: { userId: string }) {
  const theme = useTheme();
  const { session, signOut } = useAuth();
  const isSelf = session?.user.id === userId;
  const [tab, setTab] = useState<Tab>('posts');

  const profile = useQuery({ queryKey: qk.profile(userId), queryFn: () => getProfile(userId) });
  const posts = useQuery({ queryKey: qk.userPosts(userId), queryFn: () => getUserPosts(userId) });
  const tagged = useQuery({
    queryKey: qk.taggedPosts(userId),
    queryFn: () => getTaggedPosts(userId),
  });

  const active = tab === 'posts' ? posts : tagged;

  const header = (
    <View style={styles.header}>
      <View style={styles.identity}>
        <Avatar uri={profile.data?.avatar_url} username={profile.data?.username} size={72} />
        <View style={styles.counts}>
          <Stat label="Posts" value={posts.data?.length ?? 0} />
          <Stat label="Tagged" value={tagged.data?.length ?? 0} />
        </View>
      </View>

      <ThemedText type="smallBold" style={styles.username}>
        @{profile.data?.username ?? '…'}
      </ThemedText>
      {profile.data?.display_name ? (
        <ThemedText type="small">{profile.data.display_name}</ThemedText>
      ) : null}
      {profile.data?.bio ? (
        <ThemedText type="small" themeColor="textSecondary">
          {profile.data.bio}
        </ThemedText>
      ) : null}

      {isSelf ? (
        <Pressable onPress={signOut} style={[styles.signOut, { borderColor: theme.backgroundSelected }]}>
          <ThemedText type="small" themeColor="textSecondary">
            Sign out
          </ThemedText>
        </Pressable>
      ) : null}

      <View style={styles.tabs}>
        <TabButton label="Posts" active={tab === 'posts'} onPress={() => setTab('posts')} />
        <TabButton label="Tagged" active={tab === 'tagged'} onPress={() => setTab('tagged')} />
      </View>
    </View>
  );

  return (
    <PostGrid
      posts={active.data ?? []}
      refreshing={active.isRefetching}
      onRefresh={active.refetch}
      ListHeaderComponent={header}
      ListEmptyComponent={
        active.isLoading ? null : (
          <View style={styles.empty}>
            <ThemedText themeColor="textSecondary">
              {tab === 'posts' ? 'No posts yet.' : 'Not tagged in any posts yet.'}
            </ThemedText>
          </View>
        )
      }
    />
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <ThemedText type="smallBold">{value}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

function TabButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.tabButton, active && styles.tabButtonActive]}>
      <ThemedText type="smallBold" themeColor={active ? 'text' : 'textSecondary'}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { padding: 16, gap: 4 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  counts: { flexDirection: 'row', gap: 28 },
  stat: { alignItems: 'center' },
  username: { marginTop: 8 },
  signOut: {
    alignSelf: 'flex-start',
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  tabs: { flexDirection: 'row', marginTop: 16 },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: { borderBottomColor: '#3c87f7' },
  empty: { padding: 32, alignItems: 'center' },
});
