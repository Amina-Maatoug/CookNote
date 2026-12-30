import type { ReactNode } from 'react';
import { FlatList, View } from 'react-native';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { FeedbackState } from '@/components/organisms/FeedbackState';
import type { Recipe } from '@/types';

interface RecipeListProps {
  recipes: Recipe[];
  onPress: (recipe: Recipe) => void;
  favoriteIds?: ReadonlyArray<string>;
  onToggleFavorite?: (recipe: Recipe) => void;
  emptyMessage?: string;
  renderActions?: (recipe: Recipe) => ReactNode;
}

export function RecipeList({
  recipes,
  onPress,
  favoriteIds = [],
  onToggleFavorite,
  emptyMessage = 'Aucune recette.',
  renderActions,
}: RecipeListProps) {
  return (
    <FlatList
      data={recipes}
      keyExtractor={item => item.id}
      contentContainerStyle={{ padding: 16, flexGrow: 1 }}
      ItemSeparatorComponent={Separator}
      ListEmptyComponent={<FeedbackState mode="empty" message={emptyMessage} />}
      renderItem={({ item }) => (
        <View>
          <RecipeCard
            recipe={item}
            onPress={() => onPress(item)}
            isFavorite={favoriteIds.includes(item.id)}
            onToggleFavorite={
              onToggleFavorite ? () => onToggleFavorite(item) : undefined
            }
          />
          {renderActions?.(item)}
        </View>
      )}
    />
  );
}

function Separator() {
  return <View style={{ height: 12 }} />;
}
