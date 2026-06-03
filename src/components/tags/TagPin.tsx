import { Pressable, StyleSheet, Text, View } from 'react-native';

export type PinTag = {
  id: string;
  x: number;
  y: number;
  username: string;
};

type Props = {
  tag: PinTag;
  /** Absolute pixel position of the tag point within the photo. */
  left: number;
  top: number;
  /** Show a remove affordance (used on the Create screen). */
  removable?: boolean;
  onPress?: () => void;
};

const DOT = 14;

export function TagPin({ tag, left, top, removable, onPress }: Props) {
  return (
    <View style={[styles.wrap, { left, top }]} pointerEvents="box-none">
      <View style={styles.dot} />
      <Pressable onPress={onPress} style={styles.label} hitSlop={6}>
        <Text style={styles.labelText} numberOfLines={1}>
          @{tag.username}
        </Text>
        {removable ? <Text style={styles.remove}>  ✕</Text> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    alignItems: 'center',
    // Center the dot on the exact tag point.
    marginLeft: -DOT / 2,
    marginTop: -DOT / 2,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.4)',
  },
  label: {
    marginTop: 4,
    maxWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  labelText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  remove: {
    color: '#ff8a8a',
    fontSize: 13,
    fontWeight: '700',
  },
});
