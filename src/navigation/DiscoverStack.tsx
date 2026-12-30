import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { DiscoverStackParamList } from '@/navigation/types';
import { CategoryScreen } from '@/screens/CategoryScreen';
import { DiscoverScreen } from '@/screens/DiscoverScreen';
import { RecipeDetailScreen } from '@/screens/RecipeDetailScreen';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

export function DiscoverStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Discover" component={DiscoverScreen} />
      <Stack.Screen name="Category" component={CategoryScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
