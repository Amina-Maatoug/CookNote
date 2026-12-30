import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import QRCode from 'react-native-qrcode-svg';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { Badge } from '@/components/atoms/Badge';
import { FavoriteButton } from '@/components/atoms/FavoriteButton';
import { AppText } from '@/components/atoms/AppText';
import { RecipeVisual } from '@/components/molecules/RecipeVisual';
import { FeedbackState } from '@/components/organisms/FeedbackState';
import { AppLayout } from '@/components/templates/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type {
  DiscoverStackParamList,
  RecipesStackParamList,
} from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme/ThemeContext';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '@/types';
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity';
import { recipeQrValue } from '@/utils/qr';
import { NO_IDS } from '@/store/selectors';

type DetailParams = { recipeId: string };
type Props = NativeStackScreenProps<
  DiscoverStackParamList | RecipesStackParamList,
  'RecipeDetail'
>;

export function RecipeDetailScreen({ route }: Props) {
  const { recipeId } = route.params as DetailParams;
  const user = useCurrentUser();
  const { colors, spacing } = useTheme();
  const { detail, status, error, loadDetail } = useRecipesStore(
    useShallow(state => ({
      detail: state.detail,
      status: state.detailStatus,
      error: state.detailError,
      loadDetail: state.loadDetail,
    })),
  );
  const favoriteIds = useFavoritesStore(state =>
    user ? state.idsByUser[user.id] ?? NO_IDS : NO_IDS,
  );
  const toggleFavorite = useFavoritesStore(state => state.toggle);
  const addFromRecipe = useShoppingStore(state => state.addFromRecipe);
  const [servings, setServings] = useState(2);
  const [notice, setNotice] = useState<string | null>(null);
  const [qrVisible, setQrVisible] = useState(false);

  // Deux onglets peuvent afficher un détail : on recharge quand l'écran redevient actif.
  useFocusEffect(
    useCallback(() => {
      void loadDetail(recipeId, user?.id ?? null);
    }, [recipeId, user?.id, loadDetail]),
  );

  const baseServings = detail?.id === recipeId ? detail.servings : undefined;
  useEffect(() => {
    if (baseServings !== undefined) {
      setServings(Math.min(8, Math.max(1, Math.round(baseServings))));
    }
  }, [baseServings]);

  if (!user) {
    return null;
  }

  if (
    status === 'loading' ||
    status === 'idle' ||
    !detail ||
    detail.id !== recipeId
  ) {
    if (status === 'error') {
      return (
        <AppLayout title="Recette" showProfile>
          <FeedbackState
            mode="error"
            message={error ?? 'Recette introuvable.'}
            onRetry={() => {
              void loadDetail(recipeId, user.id);
            }}
          />
        </AppLayout>
      );
    }
    return (
      <AppLayout title="Recette" showProfile>
        <FeedbackState mode="loading" message="Chargement de la recette…" />
      </AppLayout>
    );
  }

  const favorite = favoriteIds.includes(detail.id);

  return (
    <AppLayout title={detail.title} scroll showProfile>
      <View style={{ position: 'relative' }}>
        <RecipeVisual recipe={detail} height={220} />
        <FavoriteButton
          isFavorite={favorite}
          onPress={() => toggleFavorite(user.id, detail.id)}
          style={{
            position: 'absolute',
            top: spacing.md,
            right: spacing.md,
          }}
        />
      </View>
      <View style={{ height: spacing.md }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        <Badge label={CATEGORY_LABELS[detail.category]} />
        <Badge label={DIFFICULTY_LABELS[detail.difficulty]} />
        <Badge label={`${detail.durationMin} min`} />
      </View>
      <View style={{ height: spacing.lg }} />
      <AppText variant="subtitle">Personnes</AppText>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          marginVertical: spacing.sm,
        }}
      >
        <AppButton
          label="−"
          variant="secondary"
          disabled={servings <= 1}
          onPress={() => setServings(value => Math.max(1, value - 1))}
        />
        <AppText variant="subtitle">{servings}</AppText>
        <AppButton
          label="+"
          variant="secondary"
          disabled={servings >= 8}
          onPress={() => setServings(value => Math.min(8, value + 1))}
        />
      </View>
      <AppText variant="subtitle" style={{ marginTop: spacing.md }}>
        Ingrédients
      </AppText>
      {detail.ingredients.map(ingredient => {
        const quantity = scaleQuantity(
          ingredient.quantity,
          detail.servings,
          servings,
        );
        return (
          <AppText key={`${ingredient.name}-${ingredient.unit}`}>
            {formatQuantity(quantity)} {ingredient.unit} {ingredient.name}
          </AppText>
        );
      })}
      <AppText variant="subtitle" style={{ marginTop: spacing.lg }}>
        Étapes
      </AppText>
      {detail.steps.map((step, index) => (
        <AppText key={`${index}-${step}`} style={{ marginTop: spacing.sm }}>
          {index + 1}. {step}
        </AppText>
      ))}
      <View style={{ height: spacing.lg }} />
      <AppButton
        label="Ajouter à ma liste de courses"
        variant="secondary"
        onPress={() => {
          addFromRecipe(user.id, detail, servings);
          setNotice('Ingrédients ajoutés à la liste de courses.');
        }}
      />
      <View style={{ height: spacing.sm }} />
      <AppButton
        label="Partager le QR code"
        variant="ghost"
        onPress={() => setQrVisible(true)}
      />
      {notice ? (
        <AppText style={{ color: colors.primary, marginTop: spacing.md }}>
          {notice}
        </AppText>
      ) : null}
      <Modal
        visible={qrVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setQrVisible(false)}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: colors.overlay,
            alignItems: 'center',
            justifyContent: 'center',
            padding: spacing.xl,
          }}
          onPress={() => setQrVisible(false)}
        >
          <Pressable
            onPress={() => undefined}
            style={{
              backgroundColor: colors.surface,
              borderRadius: 16,
              padding: spacing.xl,
              alignItems: 'center',
              gap: spacing.md,
            }}
          >
            <AppText variant="subtitle">QR de la recette</AppText>
            <QRCode value={recipeQrValue(detail.id)} size={180} />
            <AppText muted>{recipeQrValue(detail.id)}</AppText>
            <AppButton label="Fermer" onPress={() => setQrVisible(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </AppLayout>
  );
}
