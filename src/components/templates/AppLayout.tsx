import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/organisms/AppHeader';
import { useTheme } from '@/theme/ThemeContext';

interface AppLayoutProps {
  title: string;
  children: ReactNode;
  scroll?: boolean;
  showProfile?: boolean;
  showBack?: boolean;
  footer?: ReactNode;
}

export function AppLayout({
  title,
  children,
  scroll = false,
  showProfile = false,
  showBack = true,
  footer,
}: AppLayoutProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const body = scroll ? (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 32 + insets.bottom,
        }}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  ) : (
    <View style={{ flex: 1 }}>{children}</View>
  );
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: insets.top,
      }}
    >
      <AppHeader title={title} showProfile={showProfile} showBack={showBack} />
      {body}
      {footer}
    </View>
  );
}
