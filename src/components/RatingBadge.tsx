import { getRating } from '@/constants/ratings';
import type { Rating } from '@/types/models';
import { Chip } from './Chip';

export function RatingBadge({ rating }: { rating: Rating }) {
  const { label, tone } = getRating(rating);
  return <Chip small label={label} tone={tone} />;
}
