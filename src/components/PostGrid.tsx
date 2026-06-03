import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { publicImageUrl } from '@/lib/storage';
import type { PostWithRelations } from '@/types/db';

type Props = {
  posts: PostWithRelations[];
  ListHeaderComponent?: React.ComponentType<unknown> | React.ReactElement | null;
  ListEmptyComponent?: React.ComponentType<unknown> | React.ReactElement | null;
  refreshing?: boolean;
  onRefresh?: () => void;
};

/** 3-column thumbnail grid used by both Profile tabs (Posts / Tagged). */
export function PostGrid({
  posts,
  ListHeaderComponent,
  ListEmptyComponent,
  refreshing,
  onRefresh,
}: Props) {
  const router = useRouter();

  return (
    <FlashList
      data={posts}
      numColumns={3}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      refreshing={refreshing}
      onRefresh={onRefresh}
      renderItem={({ item }) => (
        <Pressable
          style={styles.cell}
          onPress={() => router.push({ pathname: '/post/[id]', params: { id: item.id } })}>
          <Image
            source={{ uri: publicImageUrl(item.image_path) }}
            style={styles.thumb}
            contentFit="cover"
            transition={120}
          />
          {item.tags.length > 0 ? (
            <View style={styles.badge}>
              <ThemedText style={styles.badgeText}>👤 {item.tags.length}</ThemedText>
            </View>
          ) : null}
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1, aspectRatio: 1, margin: 1 },
  thumb: { flex: 1, backgroundColor: '#222' },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
