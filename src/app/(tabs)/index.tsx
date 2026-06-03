import { FlashList } from '@shopify/flash-list';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PostCard } from '@/components/PostCard';
import { ThemedText } from '@/components/themed-text';
import { getFeed } from '@/features/posts/api';
import { qk } from '@/lib/queryClient';

export default function Feed() {
  const feed = useQuery({ queryKey: qk.feed, queryFn: getFeed });

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <View style={styles.header}>
        <ThemedText type="subtitle">Quo</ThemedText>
      </View>
      <FlashList
        data={feed.data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PostCard post={item} />}
        refreshing={feed.isRefetching}
        onRefresh={feed.refetch}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          feed.isLoading ? null : (
            <View style={styles.empty}>
              <ThemedText themeColor="textSecondary">
                No posts yet. Tap ➕ to create the first one.
              </ThemedText>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingBottom: 8 },
  list: { paddingTop: 4 },
  empty: { padding: 32, alignItems: 'center' },
});
