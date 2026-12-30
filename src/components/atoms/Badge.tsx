import { View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';

interface BadgeProps {
  label: string;
}

export function Badge({ label }: BadgeProps) {
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        backgroundColor: colors.tint,
        borderRadius: 999,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
      }}
    >
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}
