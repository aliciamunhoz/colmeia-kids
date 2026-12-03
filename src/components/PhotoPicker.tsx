import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { colors, radius, spacing } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon/Icon';

type PhotoPickerProps = {
  value: string[];
  onChange: (photos: string[]) => void;
  max?: number;
};

const pickerOptions: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };

export function PhotoPicker({ value, onChange, max = 3 }: PhotoPickerProps) {
  const [error, setError] = useState<string | null>(null);
  const remaining = max - value.length;

  const add = (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled) return;
    onChange([...new Set([...value, ...result.assets.map((a) => a.uri)])].slice(0, max));
  };

  const fromCamera = async () => {
    setError(null);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return setError('Allow camera access to take photos.');
    add(await ImagePicker.launchCameraAsync(pickerOptions));
  };

  const fromGallery = async () => {
    setError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return setError('Allow photo library access to choose photos.');
    add(
      await ImagePicker.launchImageLibraryAsync({
        ...pickerOptions,
        allowsMultipleSelection: remaining > 1,
        selectionLimit: remaining,
      }),
    );
  };

  const remove = (uri: string) => onChange(value.filter((p) => p !== uri));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText variant="label" color="textSecondary">Photos</AppText>
        <AppText variant="caption" color="textSecondary">{value.length} of {max}</AppText>
      </View>

      {value.length > 0 && (
        <View style={styles.thumbs}>
          {value.map((uri, index) => (
            <View key={uri} style={styles.thumb}>
              <Image source={{ uri }} style={styles.image} accessibilityLabel={`Photo ${index + 1}`} />
              <Pressable
                onPress={() => remove(uri)}
                accessibilityRole="button"
                accessibilityLabel={`Remove photo ${index + 1}`}
                hitSlop={8}
                style={styles.remove}
              >
                <Icon name="x" size={14} color={colors.textOnPrimary} />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {remaining > 0 && (
        <View style={styles.buttons}>
          <View style={styles.flex}>
            <Button title="Camera" icon="camera" variant="secondary" fullWidth onPress={fromCamera} />
          </View>
          <View style={styles.flex}>
            <Button title="Gallery" icon="image" variant="secondary" fullWidth onPress={fromGallery} />
          </View>
        </View>
      )}

      {error && <AppText variant="small" color="danger">{error}</AppText>}
    </View>
  );
}

const THUMB = 84;

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  thumb: { width: THUMB, height: THUMB },
  image: { width: THUMB, height: THUMB, borderRadius: radius.sm, backgroundColor: colors.border },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.primary,
  },
  buttons: { flexDirection: 'row', gap: spacing.xs },
  flex: { flex: 1 },
});
