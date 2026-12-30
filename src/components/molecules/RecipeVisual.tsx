import { Image, View } from 'react-native';
import { AppText } from '@/components/atoms/AppText';
import { CATEGORY_LABELS, type Category, type Recipe } from '@/types';
import { catalogImage } from '@/utils/recipeImages';

const CATEGORY_COLOR: Record<Category, string> = {
  entree: '#C2410C',
  plat: '#1F6B4A',
  dessert: '#9D174D',
  encas: '#1D4ED8',
  'petit-dejeuner': '#B45309',
};

function displayableUri(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  if (value.startsWith('file://') || value.startsWith('content://')) {
    return value;
  }
  return null;
}

interface RecipeVisualProps {
  recipe: Pick<Recipe, 'title' | 'category' | 'image' | 'photoUri'>;
  height: number;
}

export function RecipeVisual({ recipe, height }: RecipeVisualProps) {
  const uri = displayableUri(recipe.photoUri) ?? displayableUri(recipe.image);
  const source = uri ? { uri } : catalogImage(recipe.image);
  if (source) {
    return (
      <Image
        accessibilityIgnoresInvertColors
        source={source}
        style={{ width: '100%', height, backgroundColor: '#D6D3D1' }}
        resizeMode="cover"
      />
    );
  }
  return (
    <View
      style={{
        width: '100%',
        height,
        backgroundColor: CATEGORY_COLOR[recipe.category],
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
      }}
    >
      <AppText
        style={{ color: '#FFFFFF', fontWeight: '700', textAlign: 'center' }}
      >
        {CATEGORY_LABELS[recipe.category]}
      </AppText>
    </View>
  );
}
