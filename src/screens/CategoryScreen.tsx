import { useEffect } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { FeedbackState } from '@/components/organisms/FeedbackState';
import { RecipeList } from '@/components/organisms/RecipeList';
import { AppLayout } from '@/components/templates/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { NO_IDS } from '@/store/selectors';
import { CATEGORY_LABELS } from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'Category'>;

export function CategoryScreen({ route, navigation }: Props) {
  const { category } = route.params;
  const user = useCurrentUser();
  const favoriteIds = useFavoritesStore(state =>
    user ? state.idsByUser[user.id] ?? NO_IDS : NO_IDS,
  );
  const toggleFavorite = useFavoritesStore(state => state.toggle);
  const { recipes, status, error, loadCategory } = useRecipesStore(
    useShallow(state => ({
      recipes: state.categoryRecipes,
      status: state.categoryStatus,
      error: state.categoryError,
      loadCategory: state.loadCategory,
    })),
  );

  useEffect(() => {
    void loadCategory(category);
  }, [category, loadCategory]);

  return (
    <AppLayout title={CATEGORY_LABELS[category]} showProfile>
      {status === 'loading' || status === 'idle' ? (
        <FeedbackState mode="loading" message="Chargement des recettes…" />
      ) : status === 'error' ? (
        <FeedbackState
          mode="error"
          message={error ?? 'Impossible de charger cette catégorie.'}
          onRetry={() => {
            void loadCategory(category);
          }}
        />
      ) : (
        <RecipeList
          recipes={recipes}
          emptyMessage="Cette catégorie est vide."
          onPress={recipe =>
            navigation.navigate('RecipeDetail', { recipeId: recipe.id })
          }
          favoriteIds={favoriteIds}
          onToggleFavorite={
            user
              ? recipe => toggleFavorite(user.id, recipe.id)
              : undefined
          }
        />
      )}
    </AppLayout>
  );
}
