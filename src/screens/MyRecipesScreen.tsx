import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { FeedbackState } from '@/components/organisms/FeedbackState';
import { RecipeList } from '@/components/organisms/RecipeList';
import { AppLayout } from '@/components/templates/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { RecipesStackParamList } from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { NO_IDS, NO_RECIPES } from '@/store/selectors';

type Props = NativeStackScreenProps<RecipesStackParamList, 'MyRecipes'>;
type Segment = 'favorites' | 'mine';

export function MyRecipesScreen({ navigation }: Props) {
  const user = useCurrentUser();
  const { spacing } = useTheme();
  const [segment, setSegment] = useState<Segment>('favorites');
  const { catalog, personal, catalogStatus, loadCatalog, deletePersonal } =
    useRecipesStore(
      useShallow(state => ({
        catalog: state.catalog,
        personal: user
          ? state.personalByUser[user.id] ?? NO_RECIPES
          : NO_RECIPES,
        catalogStatus: state.catalogStatus,
        loadCatalog: state.loadCatalog,
        deletePersonal: state.deletePersonal,
      })),
    );
  const favoriteIds = useFavoritesStore(state =>
    user ? state.idsByUser[user.id] ?? NO_IDS : NO_IDS,
  );
  const toggleFavorite = useFavoritesStore(state => state.toggle);

  useEffect(() => {
    if (catalogStatus === 'idle') {
      void loadCatalog();
    }
  }, [catalogStatus, loadCatalog]);

  const favorites = useMemo(() => {
    const pool = [...personal, ...catalog];
    const found: Recipe[] = [];
    for (const id of favoriteIds) {
      const recipe = pool.find(item => item.id === id);
      if (recipe) {
        found.push(recipe);
      }
    }
    return found;
  }, [favoriteIds, personal, catalog]);

  if (!user) {
    return null;
  }

  const confirmDelete = (recipe: Recipe) => {
    Alert.alert('Supprimer la recette', `Supprimer « ${recipe.title} » ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => deletePersonal(user.id, recipe.id),
      },
    ]);
  };

  return (
    <AppLayout title="Mes recettes" showProfile>
      <View
        style={{
          flexDirection: 'row',
          gap: spacing.sm,
          padding: spacing.lg,
          paddingBottom: 0,
        }}
      >
        <SegmentButton
          label="Favoris"
          active={segment === 'favorites'}
          onPress={() => setSegment('favorites')}
        />
        <SegmentButton
          label="Créées par moi"
          active={segment === 'mine'}
          onPress={() => setSegment('mine')}
        />
      </View>
      {segment === 'mine' ? (
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          <AppButton
            label="Nouvelle recette"
            onPress={() => navigation.navigate('RecipeForm', {})}
          />
        </View>
      ) : null}
      {segment === 'favorites' ? (
        <RecipeList
          recipes={favorites}
          emptyMessage="Aucun favori pour le moment."
          onPress={recipe =>
            navigation.navigate('RecipeDetail', { recipeId: recipe.id })
          }
          favoriteIds={favoriteIds}
          onToggleFavorite={recipe => toggleFavorite(user.id, recipe.id)}
        />
      ) : personal.length === 0 ? (
        <FeedbackState
          mode="empty"
          message="Vous n'avez pas encore créé de recette."
        />
      ) : (
        <RecipeList
          recipes={personal}
          onPress={recipe =>
            navigation.navigate('RecipeDetail', { recipeId: recipe.id })
          }
          favoriteIds={favoriteIds}
          onToggleFavorite={recipe => toggleFavorite(user.id, recipe.id)}
          renderActions={recipe => (
            <View
              style={{
                flexDirection: 'row',
                gap: spacing.sm,
                marginTop: spacing.sm,
              }}
            >
              <AppButton
                label="Modifier"
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() =>
                  navigation.navigate('RecipeForm', { recipeId: recipe.id })
                }
              />
              <AppButton
                label="Supprimer"
                variant="danger"
                style={{ flex: 1 }}
                onPress={() => confirmDelete(recipe)}
              />
            </View>
          )}
        />
      )}
    </AppLayout>
  );
}

function SegmentButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { colors, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        flex: 1,
        alignItems: 'center',
        paddingVertical: spacing.md,
        borderRadius: 12,
        backgroundColor: active ? colors.primary : colors.surface,
        borderWidth: 1,
        borderColor: active ? colors.primary : colors.border,
      }}
    >
      <AppText
        style={{
          color: active ? colors.primaryText : colors.text,
          fontWeight: '700',
        }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
