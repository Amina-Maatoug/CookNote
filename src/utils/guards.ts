import {
  CATEGORIES,
  DIFFICULTIES,
  type Category,
  type Difficulty,
  type Ingredient,
  type Recipe,
} from '@/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isCategory(value: unknown): value is Category {
  return (
    typeof value === 'string' &&
    (CATEGORIES as readonly string[]).includes(value)
  );
}

export function isDifficulty(value: unknown): value is Difficulty {
  return (
    typeof value === 'string' &&
    (DIFFICULTIES as readonly string[]).includes(value)
  );
}

export function isIngredient(value: unknown): value is Ingredient {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.name === 'string' &&
    value.name.trim().length > 0 &&
    typeof value.quantity === 'number' &&
    Number.isFinite(value.quantity) &&
    value.quantity > 0 &&
    typeof value.unit === 'string' &&
    value.unit.trim().length > 0
  );
}

export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) {
    return false;
  }
  if (typeof value.id !== 'string' || value.id.trim().length === 0) {
    return false;
  }
  if (typeof value.title !== 'string' || value.title.trim().length === 0) {
    return false;
  }
  if (!isCategory(value.category) || !isDifficulty(value.difficulty)) {
    return false;
  }
  if (
    typeof value.durationMin !== 'number' ||
    !Number.isFinite(value.durationMin) ||
    value.durationMin <= 0
  ) {
    return false;
  }
  if (
    typeof value.servings !== 'number' ||
    !Number.isFinite(value.servings) ||
    value.servings <= 0
  ) {
    return false;
  }
  if (typeof value.image !== 'string') {
    return false;
  }
  if (!Array.isArray(value.ingredients) || value.ingredients.length === 0) {
    return false;
  }
  if (!value.ingredients.every(isIngredient)) {
    return false;
  }
  if (!Array.isArray(value.steps) || value.steps.length === 0) {
    return false;
  }
  if (
    !value.steps.every(
      step => typeof step === 'string' && step.trim().length > 0,
    )
  ) {
    return false;
  }
  if (value.isPersonal !== undefined && typeof value.isPersonal !== 'boolean') {
    return false;
  }
  if (
    value.photoUri !== undefined &&
    value.photoUri !== null &&
    typeof value.photoUri !== 'string'
  ) {
    return false;
  }
  return true;
}

export function parseRecipeList(input: unknown): Recipe[] {
  if (!Array.isArray(input)) {
    throw new Error('Le fichier doit contenir un tableau de recettes.');
  }
  const recipes: Recipe[] = [];
  for (const item of input) {
    if (!isRecipe(item)) {
      throw new Error('Une recette du fichier est invalide.');
    }
    recipes.push(item);
  }
  return recipes;
}
