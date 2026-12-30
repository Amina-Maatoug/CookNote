import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RecipesStackParamList } from '@/navigation/types';
import { MyRecipesScreen } from '@/screens/MyRecipesScreen';
import { RecipeDetailScreen } from '@/screens/RecipeDetailScreen';
import { RecipeFormScreen } from '@/screens/RecipeFormScreen';

const Stack = createNativeStackNavigator<RecipesStackParamList>();

export function RecipesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MyRecipes" component={MyRecipesScreen} />
      <Stack.Screen name="RecipeForm" component={RecipeFormScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
