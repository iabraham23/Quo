import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { TaggablePhoto } from '@/components/tags/TaggablePhoto';
import { ThemedText } from '@/components/themed-text';
import { UserListItem } from '@/components/UserListItem';
import { getPost } from '@/features/posts/api';
import { publicImageUrl } from '@/lib/storage';
import { qk } from '@/lib/queryClient';

export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const post = useQuery({ queryKey: qk.post(id), queryFn: () => getPost(id) });

  if (post.isLoading || !post.data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  const data = post.data;
  const goToProfile = (userId: string) =>
    router.push({ pathname: '/profile/[id]', params: { id: userId } });

  return (
    <ScrollView>
      <View style={styles.header}>
        <Avatar uri={data.author.avatar_url} username={data.author.username} size={36} />
        <ThemedText type="smallBold">@{data.author.username}</ThemedText>
      </View>

      <TaggablePhoto
        uri={publicImageUrl(data.image_path)}
        tags={data.tags.map((t) => ({
          id: t.id,
          x: t.x,
          y: t.y,
          username: t.tagged_user.username,
        }))}
        onPressTag={(t) => {
          const tag = data.tags.find((x) => x.id === t.id);
          if (tag) goToProfile(tag.tagged_user_id);
        }}
      />

      {data.caption ? (
        <ThemedText type="small" style={styles.caption}>
          <ThemedText type="smallBold">@{data.author.username}</ThemedText> {data.caption}
        </ThemedText>
      ) : null}

      {data.tags.length > 0 ? (
        <View style={styles.taggedSection}>
          <ThemedText type="smallBold" style={styles.taggedTitle}>
            Tagged
          </ThemedText>
          {data.tags.map((tag) => (
            <UserListItem
              key={tag.id}
              profile={tag.tagged_user}
              onPress={() => goToProfile(tag.tagged_user_id)}
            />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  caption: { paddingHorizontal: 12, paddingTop: 10 },
  taggedSection: { marginTop: 16 },
  taggedTitle: { paddingHorizontal: 16, paddingBottom: 4 },
});
