import { StyleSheet, View } from 'react-native';

import { RATINGS } from '@/constants/ratings';
import { spacing } from '@/theme';
import type { Rating } from '@/types/models';
import { Chip } from './Chip';

type RatingSelectorProps = {
  value: Rating | null;
  onChange: (value: Rating) => void;
};

export function RatingSelector({ value, onChange }: RatingSelectorProps) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {RATINGS.map((rating) => {
        const selected = rating.value === value;
        return (
          <Chip
            key={rating.value}
            label={rating.label}
            tone={selected ? rating.tone : 'neutral'}
            icon={selected ? 'check' : undefined}
            onPress={() => onChange(rating.value)}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
