export const CATEGORIES = [
  'entree',
  'plat',
  'dessert',
  'encas',
  'petit-dejeuner',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const DIFFICULTIES = ['facile', 'moyen', 'difficile'] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

export type ThemeMode = 'light' | 'dark';

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export interface Ingredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  durationMin: number;
  servings: number;
  image: string;
  ingredients: Ingredient[];
  steps: string[];
  isPersonal?: boolean;
  photoUri?: string | null;
}

export type RecipeDraft = Omit<Recipe, 'id'>;

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
}

export interface ShoppingItem {
  id: string;
  userId: string;
  recipeId: string;
  recipeTitle: string;
  name: string;
  quantity: number;
  unit: string;
  checked: boolean;
}

export interface JournalEntry {
  id: string;
  userId: string;
  recipeId: string;
  recipeTitle: string;
  photoUri: string;
  date: string;
  rating: number;
  comment: string;
}

export interface ShoppingProgress {
  bought: number;
  total: number;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  encas: 'Encas',
  'petit-dejeuner': 'Petit-déjeuner',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
};
