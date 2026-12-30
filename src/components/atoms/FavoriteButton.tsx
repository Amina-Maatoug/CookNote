import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { AppIcon } from '@/components/atoms/AppIcon';
import { useTheme } from '@/theme/ThemeContext';

interface FavoriteButtonProps {
  isFavorite: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function FavoriteButton({
  isFavorite,
  onPress,
  style,
}: FavoriteButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'
      }
      accessibilityState={{ checked: isFavorite }}
      hitSlop={8}
      onPress={onPress}
      style={[
        {
          width: 48,
          height: 48,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 24,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          elevation: 3,
        },
        style,
      ]}
    >
      <AppIcon
        name="heart"
        size={25}
        color={isFavorite ? colors.danger : colors.muted}
        filled={isFavorite}
      />
    </Pressable>
  );
}
