import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { RecipeVisual } from '@/components/molecules/RecipeVisual';
import { AppLayout } from '@/components/templates/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { navigatePrivate } from '@/navigation/navigatePrivate';
import type { RecipesStackParamList } from '@/navigation/types';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type RecipeDraft,
} from '@/types';
import { createId } from '@/utils/ids';
import { persistPhoto } from '@/utils/photos';
import { parsePositiveNumber } from '@/utils/validators';

type Props = NativeStackScreenProps<RecipesStackParamList, 'RecipeForm'>;

interface IngredientLine {
  key: string;
  name: string;
  quantity: string;
  unit: string;
}

interface StepLine {
  key: string;
  text: string;
}

function line(): string {
  return createId('line');
}

export function RecipeFormScreen({ navigation, route }: Props) {
  const user = useCurrentUser();
  const { colors, spacing } = useTheme();
  const recipeId = route.params.recipeId;
  const { findPersonal, savePersonal, pendingPhotoUri, consumePendingPhoto } =
    useRecipesStore(
      useShallow(state => ({
        findPersonal: state.findPersonal,
        savePersonal: state.savePersonal,
        pendingPhotoUri: state.pendingPhotoUri,
        consumePendingPhoto: state.consumePendingPhoto,
      })),
    );
  const existing =
    user && recipeId ? findPersonal(user.id, recipeId) : undefined;
  const [title, setTitle] = useState(existing?.title ?? '');
  const [category, setCategory] = useState<Category>(
    existing?.category ?? 'plat',
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    existing?.difficulty ?? 'facile',
  );
  const [duration, setDuration] = useState(
    existing ? String(existing.durationMin) : '',
  );
  const [servings, setServings] = useState(
    existing ? String(existing.servings) : '2',
  );
  const [photoUri, setPhotoUri] = useState<string | null>(
    existing?.photoUri ?? null,
  );
  const [ingredients, setIngredients] = useState<IngredientLine[]>(
    existing
      ? existing.ingredients.map(item => ({
          key: line(),
          name: item.name,
          quantity: String(item.quantity),
          unit: item.unit,
        }))
      : [{ key: line(), name: '', quantity: '', unit: '' }],
  );
  const [steps, setSteps] = useState<StepLine[]>(
    existing
      ? existing.steps.map(text => ({ key: line(), text }))
      : [{ key: line(), text: '' }],
  );
  const [error, setError] = useState<string | null>(null);
  const [savingPhoto, setSavingPhoto] = useState(false);

  useEffect(() => {
    if (!pendingPhotoUri) {
      return;
    }
    setPhotoUri(pendingPhotoUri);
    consumePendingPhoto();
  }, [pendingPhotoUri, consumePendingPhoto]);

  if (!user) {
    return null;
  }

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
      if (result.errorMessage) {
        setError(result.errorMessage);
      }
      return;
    }
    setSavingPhoto(true);
    try {
      const stored = await persistPhoto(uri);
      setPhotoUri(stored);
      setError(null);
    } catch {
      setError('Impossible d’enregistrer la photo.');
    } finally {
      setSavingPhoto(false);
    }
  };

  const submit = () => {
    if (title.trim().length < 2) {
      setError('Indiquez un titre.');
      return;
    }
    const durationMin = parsePositiveNumber(duration);
    const servingsCount = parsePositiveNumber(servings);
    if (durationMin == null || servingsCount == null) {
      setError(
        'La durée et le nombre de personnes doivent être supérieurs à 0.',
      );
      return;
    }
    const parsedIngredients = [];
    for (const item of ingredients) {
      const quantity = parsePositiveNumber(item.quantity);
      if (
        item.name.trim().length === 0 ||
        item.unit.trim().length === 0 ||
        quantity == null
      ) {
        setError(
          'Chaque ingrédient doit avoir un nom, une unité et une quantité supérieure à 0.',
        );
        return;
      }
      parsedIngredients.push({
        name: item.name.trim(),
        quantity,
        unit: item.unit.trim(),
      });
    }
    if (parsedIngredients.length === 0) {
      setError('Ajoutez au moins un ingrédient.');
      return;
    }
    const parsedSteps = steps
      .map(step => step.text.trim())
      .filter(step => step.length > 0);
    if (parsedSteps.length === 0) {
      setError('Ajoutez au moins une étape.');
      return;
    }
    const draft: RecipeDraft = {
      title: title.trim(),
      category,
      difficulty,
      durationMin,
      servings: servingsCount,
      image: photoUri ?? '',
      ingredients: parsedIngredients,
      steps: parsedSteps,
      isPersonal: true,
      photoUri,
    };
    const id = savePersonal(user.id, draft, recipeId);
    navigation.replace('RecipeDetail', { recipeId: id });
  };

  const preview = {
    title: title || 'Recette',
    category,
    image: '',
    photoUri,
  };

  return (
    <AppLayout
      title={recipeId ? 'Modifier la recette' : 'Nouvelle recette'}
      scroll
      showProfile
    >
      {photoUri ? <RecipeVisual recipe={preview} height={180} /> : null}
      <View style={{ height: spacing.md }} />
      <AppInput label="Titre" value={title} onChangeText={setTitle} />
      <AppText variant="caption">Catégorie</AppText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: spacing.sm,
          marginVertical: spacing.sm,
        }}
      >
        {CATEGORIES.map(item => (
          <Choice
            key={item}
            label={CATEGORY_LABELS[item]}
            active={category === item}
            onPress={() => setCategory(item)}
          />
        ))}
      </View>
      <AppText variant="caption">Difficulté</AppText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: spacing.sm,
          marginVertical: spacing.sm,
        }}
      >
        {DIFFICULTIES.map(item => (
          <Choice
            key={item}
            label={DIFFICULTY_LABELS[item]}
            active={difficulty === item}
            onPress={() => setDifficulty(item)}
          />
        ))}
      </View>
      <AppInput
        label="Durée (minutes)"
        value={duration}
        onChangeText={setDuration}
        keyboardType="decimal-pad"
      />
      <AppInput
        label="Nombre de personnes"
        value={servings}
        onChangeText={setServings}
        keyboardType="decimal-pad"
      />
      <AppText variant="subtitle">Ingrédients</AppText>
      {ingredients.map((item, index) => (
        <View key={item.key} style={{ marginTop: spacing.sm }}>
          <AppInput
            label={`Nom ${index + 1}`}
            value={item.name}
            onChangeText={name =>
              setIngredients(current =>
                current.map(lineItem =>
                  lineItem.key === item.key ? { ...lineItem, name } : lineItem,
                ),
              )
            }
          />
          <AppInput
            label="Quantité"
            value={item.quantity}
            keyboardType="decimal-pad"
            onChangeText={quantity =>
              setIngredients(current =>
                current.map(lineItem =>
                  lineItem.key === item.key
                    ? { ...lineItem, quantity }
                    : lineItem,
                ),
              )
            }
          />
          <AppInput
            label="Unité"
            value={item.unit}
            onChangeText={unit =>
              setIngredients(current =>
                current.map(lineItem =>
                  lineItem.key === item.key ? { ...lineItem, unit } : lineItem,
                ),
              )
            }
          />
          {ingredients.length > 1 ? (
            <AppButton
              label="Supprimer cet ingrédient"
              variant="ghost"
              onPress={() =>
                setIngredients(current =>
                  current.filter(lineItem => lineItem.key !== item.key),
                )
              }
            />
          ) : null}
        </View>
      ))}
      <AppButton
        label="Ajouter un ingrédient"
        variant="secondary"
        onPress={() =>
          setIngredients(current => [
            ...current,
            { key: line(), name: '', quantity: '', unit: '' },
          ])
        }
      />
      <AppText variant="subtitle" style={{ marginTop: spacing.lg }}>
        Étapes
      </AppText>
      {steps.map((step, index) => (
        <View key={step.key}>
          <AppInput
            label={`Étape ${index + 1}`}
            value={step.text}
            multiline
            onChangeText={text =>
              setSteps(current =>
                current.map(lineItem =>
                  lineItem.key === step.key ? { ...lineItem, text } : lineItem,
                ),
              )
            }
          />
          {steps.length > 1 ? (
            <AppButton
              label="Supprimer cette étape"
              variant="ghost"
              onPress={() =>
                setSteps(current =>
                  current.filter(lineItem => lineItem.key !== step.key),
                )
              }
            />
          ) : null}
        </View>
      ))}
      <AppButton
        label="Ajouter une étape"
        variant="secondary"
        onPress={() =>
          setSteps(current => [...current, { key: line(), text: '' }])
        }
      />
      <View style={{ height: spacing.lg }} />
      <AppButton
        label={savingPhoto ? 'Enregistrement…' : 'Photo : caméra'}
        variant="secondary"
        disabled={savingPhoto}
        onPress={() =>
          navigatePrivate(navigation, 'CameraCapture', { target: 'recipe' })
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
      <AppButton label="Enregistrer" onPress={submit} />
    </AppLayout>
  );
}

function Choice({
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
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: 999,
        backgroundColor: active ? colors.primary : colors.surface,
        borderWidth: 1,
        borderColor: active ? colors.primary : colors.border,
      }}
    >
      <AppText style={{ color: active ? colors.primaryText : colors.text }}>
        {label}
      </AppText>
    </Pressable>
  );
}
