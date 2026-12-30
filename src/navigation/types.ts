import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Category } from '@/types';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  Discover: undefined;
  Category: { category: Category };
  RecipeDetail: { recipeId: string };
};

export type RecipesStackParamList = {
  MyRecipes: undefined;
  RecipeForm: { recipeId?: string };
  RecipeDetail: { recipeId: string };
};

export type JournalStackParamList = {
  JournalHome: undefined;
  JournalForm: { recipeId?: string } | undefined;
  JournalDetail: { entryId: string };
};

export type AppTabParamList = {
  DiscoverTab: NavigatorScreenParams<DiscoverStackParamList>;
  RecipesTab: NavigatorScreenParams<RecipesStackParamList>;
  ShoppingTab: undefined;
  JournalTab: NavigatorScreenParams<JournalStackParamList>;
};

export type PrivateStackParamList = {
  Tabs: NavigatorScreenParams<AppTabParamList> | undefined;
  Profile: undefined;
  Scan: { purpose: 'journal' | 'open' };
  CameraCapture: { target: 'recipe' | 'journal' };
};
