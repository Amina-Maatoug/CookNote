import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { AuthNavigator } from '@/navigation/AuthNavigator';
import { PrivateNavigator } from '@/navigation/PrivateNavigator';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';

export function RootNavigator() {
  const sessionUserId = useAuthStore(state => state.sessionUserId);
  const { mode, colors } = useTheme();
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.danger,
    },
  };

  return (
    <NavigationContainer theme={theme}>
      {sessionUserId ? <PrivateNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
