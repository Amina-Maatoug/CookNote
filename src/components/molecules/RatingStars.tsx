import { Pressable, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';

import { useTheme } from '@/theme/ThemeContext';

interface RatingStarsProps {
  value: number;
  onChange?: (value: number) => void;
}

const STARS = [1, 2, 3, 4, 5] as const;

export function RatingStars({ value, onChange }: RatingStarsProps) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {STARS.map(star => (
        <Pressable
          key={star}
          accessibilityRole="button"
          accessibilityLabel={`${star} étoile${star > 1 ? 's' : ''}`}
          disabled={!onChange}
          onPress={() => onChange?.(star)}
        >
          <AppText
            variant="title"
            style={{ color: star <= value ? colors.accent : colors.muted }}
          >
            {star <= value ? '★' : '☆'}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}
