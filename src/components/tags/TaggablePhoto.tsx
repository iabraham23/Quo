import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { TagPin, type PinTag } from '@/components/tags/TagPin';

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

type Props = {
  uri: string;
  tags: PinTag[];
  /** When true, tapping the photo reports a normalized (x, y) to add a tag. */
  editable?: boolean;
  onAddTag?: (x: number, y: number) => void;
  /** Tapping a non-tag area (view mode), e.g. to open the post. */
  onPressImage?: () => void;
  /** Tapping an existing tag pin. */
  onPressTag?: (tag: PinTag) => void;
};

/**
 * A square photo that renders tag pins at normalized coordinates and — in
 * editable mode — turns taps into new tags. This is the heart of the tagging UX.
 */
export function TaggablePhoto({ uri, tags, editable, onAddTag, onPressImage, onPressTag }: Props) {
  const [size, setSize] = useState({ w: 0, h: 0 });

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize({ w: width, h: height });
  };

  const interactive = editable || !!onPressImage;

  return (
    <View style={styles.container} onLayout={onLayout}>
      <Pressable
        disabled={!interactive}
        onPress={(e) => {
          if (size.w === 0) return;
          if (editable) {
            const { locationX, locationY } = e.nativeEvent;
            onAddTag?.(clamp01(locationX / size.w), clamp01(locationY / size.h));
          } else {
            onPressImage?.();
          }
        }}>
        <Image source={{ uri }} style={styles.image} contentFit="cover" transition={150} />
      </Pressable>

      {size.w > 0 &&
        tags.map((tag) => (
          <TagPin
            key={tag.id}
            tag={tag}
            left={tag.x * size.w}
            top={tag.y * size.h}
            removable={editable}
            onPress={() => onPressTag?.(tag)}
          />
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#000',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
