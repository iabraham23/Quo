import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import type { Profile } from '@/types/db';

type Props = {
  profile: Profile;
  onPress?: () => void;
  trailing?: React.ReactNode;
};

export function UserListItem({ profile, onPress, trailing }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? theme.backgroundSelected : 'transparent' },
      ]}>
      <Avatar uri={profile.avatar_url} username={profile.username} size={44} />
      <View style={styles.text}>
        <ThemedText type="smallBold">@{profile.username}</ThemedText>
        {profile.display_name ? (
          <ThemedText type="small" themeColor="textSecondary">
            {profile.display_name}
          </ThemedText>
        ) : null}
      </View>
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  text: { flex: 1 },
});
