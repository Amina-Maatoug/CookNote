import {
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { PressableScale } from '@/components/atoms/PressableScale';
import { useTheme } from '@/theme/ThemeContext';

interface AppButtonProps extends Pick<PressableProps, 'onPress' | 'disabled'> {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  style?: StyleProp<ViewStyle>;
}

export function AppButton({
  label,
  onPress,
  disabled,
  variant = 'primary',
  style,
}: AppButtonProps) {
  const { colors, spacing } = useTheme();
  const background =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
      ? colors.danger
      : variant === 'secondary'
      ? colors.tint
      : 'transparent';
  const textColor =
    variant === 'primary'
      ? colors.primaryText
      : variant === 'danger'
      ? colors.background
      : colors.text;
  return (
    <PressableScale
      disabled={disabled}
      onPress={onPress}
      style={style}
      contentStyle={{
        backgroundColor: background,
        borderRadius: 999,
        minHeight: 50,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <AppText
        style={{ color: textColor, fontWeight: '700', textAlign: 'center' }}
      >
        {label}
      </AppText>
    </PressableScale>
  );
}
