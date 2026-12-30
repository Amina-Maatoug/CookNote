import { View } from 'react-native';
import { FavoriteButton } from '@/components/atoms/FavoriteButton';
import { PressableScale } from '@/components/atoms/PressableScale';
import { Badge } from '@/components/atoms/Badge';
import { AppText } from '@/components/atoms/AppText';
import { RecipeVisual } from '@/components/molecules/RecipeVisual';
import { useTheme } from '@/theme/ThemeContext';
import { DIFFICULTY_LABELS, type Recipe } from '@/types';

interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export function RecipeCard({
  recipe,
  onPress,
  isFavorite = false,
  onToggleFavorite,
}: RecipeCardProps) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ position: 'relative' }}>
      <PressableScale
        onPress={onPress}
        style={{ flex: 0 }}
        contentStyle={{
          backgroundColor: colors.card,
          borderRadius: 24,
          overflow: 'hidden',
          elevation: 3,
        }}
      >
        <RecipeVisual recipe={recipe} height={176} />
        <View style={{ padding: spacing.lg, gap: spacing.sm }}>
          <AppText variant="subtitle" numberOfLines={2}>
            {recipe.title}
          </AppText>
          <View
            style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}
          >
            <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
            <Badge label={`${recipe.durationMin} min`} />
          </View>
        </View>
      </PressableScale>
      {onToggleFavorite ? (
        <FavoriteButton
          isFavorite={isFavorite}
          onPress={onToggleFavorite}
          style={{
            position: 'absolute',
            top: spacing.md,
            right: spacing.md,
          }}
        />
      ) : null}
    </View>
  );
}
