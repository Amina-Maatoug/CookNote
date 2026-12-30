import {
  Text,
  type StyleProp,
  type TextProps,
  type TextStyle,
} from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

interface AppTextProps extends TextProps {
  variant?: 'title' | 'subtitle' | 'body' | 'caption';
  muted?: boolean;
  style?: StyleProp<TextStyle>;
}

export function AppText({
  variant = 'body',
  muted = false,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { colors, typography } = useTheme();
  const size =
    variant === 'title'
      ? typography.title
      : variant === 'subtitle'
      ? typography.subtitle
      : variant === 'caption'
      ? typography.caption
      : typography.body;
  return (
    <Text
      {...rest}
      style={[
        {
          color: muted ? colors.muted : colors.text,
          fontSize: size,
          lineHeight: Math.round(size * 1.35),
          fontFamily:
            variant === 'title' || variant === 'subtitle' ? 'serif' : undefined,
          fontWeight:
            variant === 'title' || variant === 'subtitle' ? '700' : undefined,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
