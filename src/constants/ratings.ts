import type { Tone } from '@/theme';
import type { Rating } from '@/types/models';

export type RatingOption = { value: Rating; label: string; tone: Tone };

export const RATINGS: RatingOption[] = [
  { value: 'excellent', label: 'Excellent', tone: 'green' },
  { value: 'good', label: 'Good', tone: 'blue' },
  { value: 'fair', label: 'Fair', tone: 'honey' },
  { value: 'poor', label: 'Poor', tone: 'red' },
];

export const getRating = (value: Rating) => RATINGS.find((r) => r.value === value) ?? RATINGS[1];
