import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

type Props = {
  uri?: string | null;
  username?: string | null;
  size?: number;
};

export function Avatar({ uri, username, size = 40 }: Props) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return <Image source={{ uri }} style={[styles.base, dimension]} contentFit="cover" />;
  }

  const initial = (username ?? '?').charAt(0).toUpperCase();
  return (
    <View style={[styles.base, styles.fallback, dimension]}>
      <ThemedText style={{ fontSize: size * 0.45, fontWeight: '700', color: '#fff' }}>
        {initial}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: '#ccc' },
  fallback: {
    backgroundColor: '#7c8db5',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
