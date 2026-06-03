import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaggablePhoto } from '@/components/tags/TaggablePhoto';
import { ThemedText } from '@/components/themed-text';
import { createPost } from '@/features/posts/api';
import { draftTags, useDraftTags } from '@/features/tags/draftTags';
import { useTheme } from '@/hooks/use-theme';
import { qk } from '@/lib/queryClient';
import { useAuth } from '@/providers/auth';

export default function Create() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const userId = session!.user.id;

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const drafts = useDraftTags();

  const share = useMutation({
    mutationFn: () =>
      createPost({ authorId: userId, localImageUri: imageUri!, caption, tags: drafts }),
    onSuccess: () => {
      draftTags.clear();
      setImageUri(null);
      setCaption('');
      queryClient.invalidateQueries({ queryKey: qk.feed });
      queryClient.invalidateQueries({ queryKey: qk.userPosts(userId) });
      router.replace('/(tabs)');
    },
    onError: (e: unknown) =>
      Alert.alert('Could not share', e instanceof Error ? e.message : 'Unknown error'),
  });

  async function pickImage() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo access to create a post.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      draftTags.clear();
      setImageUri(result.assets[0].uri);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <ThemedText type="subtitle">New post</ThemedText>
        </View>

        {imageUri ? (
          <>
            <TaggablePhoto
              uri={imageUri}
              editable
              tags={drafts.map((d) => ({ id: d.id, x: d.x, y: d.y, username: d.username }))}
              onAddTag={(x, y) =>
                router.push({ pathname: '/tag-users', params: { x: String(x), y: String(y) } })
              }
              onPressTag={(t) => draftTags.remove(t.id)}
            />
            <ThemedText type="small" themeColor="textSecondary" style={styles.hint}>
              Tap the photo to tag someone · tap a tag to remove it
            </ThemedText>

            <TextInput
              style={[styles.caption, { backgroundColor: theme.backgroundElement, color: theme.text }]}
              placeholder="Write a caption…"
              placeholderTextColor={theme.textSecondary}
              value={caption}
              onChangeText={setCaption}
              multiline
            />

            <View style={styles.actions}>
              <Pressable onPress={pickImage} style={styles.secondary}>
                <ThemedText type="smallBold" themeColor="textSecondary">
                  Change photo
                </ThemedText>
              </Pressable>
              <Pressable
                style={[styles.share, share.isPending && styles.disabled]}
                disabled={share.isPending}
                onPress={() => share.mutate()}>
                {share.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <ThemedText style={styles.shareText}>Share</ThemedText>
                )}
              </Pressable>
            </View>
          </>
        ) : (
          <Pressable
            style={[styles.picker, { borderColor: theme.backgroundSelected }]}
            onPress={pickImage}>
            <ThemedText style={styles.pickerEmoji}>🖼️</ThemedText>
            <ThemedText type="smallBold">Choose a photo</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Then tap it to tag people
            </ThemedText>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 40 },
  header: { paddingHorizontal: 16, paddingBottom: 12 },
  hint: { textAlign: 'center', paddingVertical: 8 },
  caption: {
    marginHorizontal: 16,
    marginTop: 8,
    minHeight: 80,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  secondary: { paddingVertical: 12 },
  share: {
    backgroundColor: '#3c87f7',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
    minWidth: 110,
    alignItems: 'center',
  },
  shareText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  disabled: { opacity: 0.5 },
  picker: {
    margin: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 64,
    alignItems: 'center',
    gap: 6,
  },
  pickerEmoji: { fontSize: 40 },
});
