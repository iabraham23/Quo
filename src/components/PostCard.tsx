import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { TaggablePhoto } from '@/components/tags/TaggablePhoto';
import type { PinTag } from '@/components/tags/TagPin';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { publicImageUrl } from '@/lib/storage';
import type { PostWithRelations } from '@/types/db';

export function PostCard({ post }: { post: PostWithRelations }) {
  const router = useRouter();
  const uri = publicImageUrl(post.image_path);
  const pins: PinTag[] = post.tags.map((t) => ({
    id: t.id,
    x: t.x,
    y: t.y,
    username: t.tagged_user.username,
  }));

  const openPost = () => router.push({ pathname: '/post/[id]', params: { id: post.id } });
  const openAuthor = () =>
    router.push({ pathname: '/profile/[id]', params: { id: post.author_id } });

  return (
    <ThemedView style={styles.card}>
      <Pressable style={styles.header} onPress={openAuthor} hitSlop={6}>
        <Avatar uri={post.author.avatar_url} username={post.author.username} size={36} />
        <ThemedText type="smallBold">@{post.author.username}</ThemedText>
      </Pressable>

      <TaggablePhoto
        uri={uri}
        tags={pins}
        onPressImage={openPost}
        onPressTag={(t) => {
          const tag = post.tags.find((x) => x.id === t.id);
          if (tag) router.push({ pathname: '/profile/[id]', params: { id: tag.tagged_user_id } });
        }}
      />

      <View style={styles.footer}>
        {post.caption ? (
          <ThemedText type="small">
            <ThemedText type="smallBold">@{post.author.username}</ThemedText> {post.caption}
          </ThemedText>
        ) : null}
        {pins.length > 0 ? (
          <Pressable onPress={openPost}>
            <ThemedText type="small" themeColor="textSecondary">
              👤 {pins.length} {pins.length === 1 ? 'person' : 'people'} tagged
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  footer: { paddingHorizontal: 12, paddingTop: 8, gap: 4 },
});
