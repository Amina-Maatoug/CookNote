import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DiscoverStack } from '@/navigation/DiscoverStack';
import { JournalStack } from '@/navigation/JournalStack';
import { RecipesStack } from '@/navigation/RecipesStack';
import type { AppTabParamList } from '@/navigation/types';
import { ShoppingScreen } from '@/screens/ShoppingScreen';
import { useTheme } from '@/theme/ThemeContext';

const icon =
  (emoji: string) =>
  ({ focused }: { focused: boolean }) =>
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>;

const Tab = createBottomTabNavigator<AppTabParamList>();

export function AppTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          elevation: 12,
        },
      }}
    >
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverStack}
        options={{ title: 'Découvrir', tabBarIcon: icon('🍳') }}
      />
      <Tab.Screen
        name="RecipesTab"
        component={RecipesStack}
        options={{ title: 'Recettes', tabBarIcon: icon('📖') }}
      />
      <Tab.Screen
        name="ShoppingTab"
        component={ShoppingScreen}
        options={{ title: 'Courses', tabBarIcon: icon('🛒') }}
      />
      <Tab.Screen
        name="JournalTab"
        component={JournalStack}
        options={{ title: 'Carnet', tabBarIcon: icon('📷') }}
      />
    </Tab.Navigator>
  );
}
