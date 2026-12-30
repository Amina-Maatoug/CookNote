import { Pressable, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppIcon } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { navigatePrivate } from '@/navigation/navigatePrivate';
import { useTheme } from '@/theme/ThemeContext';

interface AppHeaderProps {
  title: string;
  showProfile?: boolean;
  showBack?: boolean;
}

export function AppHeader({
  title,
  showProfile = false,
  showBack = true,
}: AppHeaderProps) {
  const navigation = useNavigation();
  const { colors, spacing } = useTheme();
  // « Retour » seulement dans une pile (pas à la racine d'un onglet).
  const state = navigation.getState();
  const canGoBack = showBack && state?.type === 'stack' && state.index > 0;
  return (
    <View
      style={{
        minHeight: 56,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
      }}
    >
      {canGoBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          hitSlop={8}
          style={{
            width: 40,
            height: 40,
            flexShrink: 0,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.tint,
            borderRadius: 20,
          }}
          onPress={() => navigation.goBack()}
        >
          <AppIcon name="arrow-left" size={21} color={colors.primary} />
        </Pressable>
      ) : null}
      <AppText
        variant="title"
        numberOfLines={2}
        style={{ flex: 1, minWidth: 0 }}
      >
        {title}
      </AppText>
      {showProfile ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profil"
          hitSlop={8}
          style={{
            width: 40,
            height: 40,
            flexShrink: 0,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.tint,
            borderRadius: 20,
          }}
          onPress={() => navigatePrivate(navigation, 'Profile', undefined)}
        >
          <AppIcon name="user" size={21} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}
