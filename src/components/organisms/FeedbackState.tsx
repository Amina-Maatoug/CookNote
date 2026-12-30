import { ActivityIndicator, View } from 'react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';

interface FeedbackStateProps {
  mode: 'loading' | 'empty' | 'error';
  message: string;
  onRetry?: () => void;
}

export function FeedbackState({ mode, message, onRetry }: FeedbackStateProps) {
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.xl,
        gap: spacing.md,
      }}
    >
      {mode === 'loading' ? (
        <ActivityIndicator color={colors.primary} size="large" />
      ) : null}
      <AppText muted={mode !== 'error'} style={{ textAlign: 'center' }}>
        {message}
      </AppText>
      {mode === 'error' && onRetry ? (
        <AppButton label="Réessayer" onPress={onRetry} />
      ) : null}
    </View>
  );
}
