import { useEffect, useState } from 'react';
import { Alert, FlatList, Linking, Modal, Pressable, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { RatingStars } from '@/components/molecules/RatingStars';
import { FeedbackState } from '@/components/organisms/FeedbackState';
import { AppLayout } from '@/components/templates/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { navigatePrivate } from '@/navigation/navigatePrivate';
import type { JournalStackParamList } from '@/navigation/types';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import type { Recipe } from '@/types';
import { persistPhoto } from '@/utils/photos';
import { NO_RECIPES } from '@/store/selectors';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalForm'>;

export function JournalFormScreen({ navigation }: Props) {
  const user = useCurrentUser();
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const {
    catalog,
    personal,
    catalogStatus,
    catalogError,
    loadCatalog,
    resolveCatalogRecipe,
    findPersonal,
  } = useRecipesStore(
    useShallow(state => ({
      catalog: state.catalog,
      personal: user ? state.personalByUser[user.id] ?? NO_RECIPES : NO_RECIPES,
      catalogStatus: state.catalogStatus,
      catalogError: state.catalogError,
      loadCatalog: state.loadCatalog,
      resolveCatalogRecipe: state.resolveCatalogRecipe,
      findPersonal: state.findPersonal,
    })),
  );
  const {
    addEntry,
    pendingPhotoUri,
    consumePendingPhoto,
    pendingRecipeId,
    consumePendingRecipeId,
  } = useJournalStore(
    useShallow(state => ({
      addEntry: state.addEntry,
      pendingPhotoUri: state.pendingPhotoUri,
      consumePendingPhoto: state.consumePendingPhoto,
      pendingRecipeId: state.pendingRecipeId,
      consumePendingRecipeId: state.consumePendingRecipeId,
    })),
  );
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);

  useEffect(() => {
    if (catalogStatus === 'idle') {
      void loadCatalog();
    }
  }, [catalogStatus, loadCatalog]);

  useEffect(() => {
    if (!pendingPhotoUri) {
      return;
    }
    setPhotoUri(pendingPhotoUri);
    consumePendingPhoto();
  }, [pendingPhotoUri, consumePendingPhoto]);

  const applyRecipeId = useCallback(
    async (id: string) => {
      if (!user) {
        return;
      }
      const own = findPersonal(user.id, id);
      if (own) {
        setRecipe(own);
        setError(null);
        return;
      }
      const result = await resolveCatalogRecipe(id);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setRecipe(result.recipe);
      setError(null);
    },
    [findPersonal, resolveCatalogRecipe, user],
  );

  useFocusEffect(
    useCallback(() => {
      if (!pendingRecipeId) {
        return;
      }
      const id = pendingRecipeId;
      consumePendingRecipeId();
      void applyRecipeId(id);
    }, [pendingRecipeId, consumePendingRecipeId, applyRecipeId]),
  );

  if (!user) {
    return null;
  }

  const choices = [
    ...personal,
    ...catalog.filter(item => !personal.some(own => own.id === item.id)),
  ];

  const pickGallery = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
    });
    if (result.didCancel) {
      return;
    }
    if (result.errorCode === 'permission') {
      Alert.alert(
        'Photos',
        'Autorisez l’accès à la galerie dans les réglages.',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Réglages', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }
    const uri = result.assets?.[0]?.uri;
    if (!uri) {
      return;
    }
    setSavingPhoto(true);
    try {
      setPhotoUri(await persistPhoto(uri));
    } catch {
      setError('Impossible d’enregistrer la photo.');
    } finally {
      setSavingPhoto(false);
    }
  };

  const submit = () => {
    if (!recipe) {
      setError('Choisissez une recette.');
      return;
    }
    if (!photoUri) {
      setError('Ajoutez une photo du plat.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setError('Donnez une note de 1 à 5.');
      return;
    }
    const id = addEntry(user.id, {
      recipeId: recipe.id,
      recipeTitle: recipe.title,
      photoUri,
      rating,
      comment,
    });
    navigation.replace('JournalDetail', { entryId: id });
  };

  return (
    <AppLayout title="Nouvelle entrée" scroll showProfile>
      <AppText muted>Date : aujourd’hui</AppText>
      <View style={{ height: spacing.md }} />
      <AppText variant="subtitle">
        {recipe ? recipe.title : 'Aucune recette choisie'}
      </AppText>
      <View style={{ height: spacing.sm }} />
      <AppButton
        label="Choisir une recette"
        variant="secondary"
        onPress={() => setPickerOpen(true)}
      />
      <View style={{ height: spacing.sm }} />
      <AppButton
        label="Scanner un QR code"
        variant="secondary"
        onPress={() =>
          navigatePrivate(navigation, 'Scan', { purpose: 'journal' })
        }
      />
      {catalogStatus === 'error' ? (
        <View style={{ marginTop: spacing.md }}>
          <FeedbackState
            mode="error"
            message={catalogError ?? 'Catalogue indisponible.'}
            onRetry={() => {
              void loadCatalog();
            }}
          />
        </View>
      ) : null}
      <View style={{ height: spacing.lg }} />
      <AppText variant="subtitle">Note</AppText>
      <RatingStars value={rating} onChange={setRating} />
      <View style={{ height: spacing.md }} />
      <AppInput
        label="Commentaire"
        value={comment}
        onChangeText={setComment}
        multiline
      />
      <AppText muted>
        {photoUri ? 'Photo enregistrée sur le téléphone.' : 'Aucune photo.'}
      </AppText>
      <View style={{ height: spacing.md }} />
      <AppButton
        label={savingPhoto ? 'Enregistrement…' : 'Photo : caméra'}
        variant="secondary"
        disabled={savingPhoto}
        onPress={() =>
          navigatePrivate(navigation, 'CameraCapture', { target: 'journal' })
        }
      />
      <View style={{ height: spacing.sm }} />
      <AppButton
        label="Photo : galerie"
        variant="secondary"
        disabled={savingPhoto}
        onPress={() => {
          void pickGallery();
        }}
      />
      {error ? (
        <AppText style={{ color: colors.danger, marginTop: spacing.md }}>
          {error}
        </AppText>
      ) : null}
      <View style={{ height: spacing.lg }} />
      <AppButton label="Enregistrer dans le carnet" onPress={submit} />
      <Modal
        visible={pickerOpen}
        animationType="slide"
        onRequestClose={() => setPickerOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: colors.background,
            padding: spacing.lg,
            paddingTop: spacing.lg + insets.top,
            paddingBottom: spacing.lg + insets.bottom,
          }}
        >
          <AppText variant="subtitle" style={{ marginBottom: spacing.md }}>
            Choisir une recette
          </AppText>
          {catalogStatus === 'loading' ? (
            <FeedbackState mode="loading" message="Chargement…" />
          ) : (
            <FlatList
              data={choices}
              keyExtractor={item => item.id}
              ListEmptyComponent={
                <FeedbackState
                  mode="empty"
                  message="Aucune recette disponible."
                />
              }
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    setRecipe(item);
                    setPickerOpen(false);
                    setError(null);
                  }}
                  style={{
                    paddingVertical: spacing.md,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  }}
                >
                  <AppText>{item.title}</AppText>
                </Pressable>
              )}
            />
          )}
          <AppButton
            label="Fermer"
            variant="secondary"
            onPress={() => setPickerOpen(false)}
          />
        </View>
      </Modal>
    </AppLayout>
  );
}
