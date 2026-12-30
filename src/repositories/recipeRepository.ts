import rawCatalog from '../../assets/data/recipes.json';
import { RecipeNotFoundError, SimulatedDataError } from '@/repositories/errors';
import type { Category, Recipe } from '@/types';
import { isRecipe } from '@/utils/guards';

let simulateErrors = false;
let requestCount = 0;
let cachedCatalog: Recipe[] | null = null;

export function setSimulateErrors(enabled: boolean): void {
  if (simulateErrors === enabled) {
    return;
  }
  simulateErrors = enabled;
  requestCount = 0;
}

function wait(): Promise<void> {
  const delay = 300 + Math.floor(Math.random() * 501);
  return new Promise(resolve => {
    setTimeout(resolve, delay);
  });
}

async function run<T>(work: () => T): Promise<T> {
  await wait();
  requestCount += 1;
  if (simulateErrors && requestCount % 3 === 0) {
    throw new SimulatedDataError();
  }
  return work();
}

/** « pates » doit trouver « Pâtes » : on ignore la casse et les accents. */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'oe')
    .trim()
    .toLowerCase();
}

function loadCatalog(): Recipe[] {
  if (cachedCatalog) {
    return cachedCatalog;
  }
  const input: unknown = rawCatalog;
  if (!Array.isArray(input)) {
    throw new Error('Le catalogue doit être un tableau.');
  }
  const recipes: Recipe[] = [];
  for (const item of input) {
    if (!isRecipe(item)) {
      throw new Error('Une recette du catalogue est invalide.');
    }
    recipes.push(item);
  }
  cachedCatalog = recipes;
  return recipes;
}

function cloneRecipe(recipe: Recipe): Recipe {
  return {
    ...recipe,
    ingredients: recipe.ingredients.map(ingredient => ({ ...ingredient })),
    steps: [...recipe.steps],
  };
}

export const recipeRepository = {
  getAll(): Promise<Recipe[]> {
    return run(() => loadCatalog().map(cloneRecipe));
  },

  getById(id: string): Promise<Recipe> {
    return run(() => {
      const recipe = loadCatalog().find(item => item.id === id);
      if (!recipe) {
        throw new RecipeNotFoundError(id);
      }
      return cloneRecipe(recipe);
    });
  },

  getByCategory(category: Category): Promise<Recipe[]> {
    return run(() =>
      loadCatalog()
        .filter(recipe => recipe.category === category)
        .map(cloneRecipe),
    );
  },

  search(text: string): Promise<Recipe[]> {
    return run(() => {
      const query = normalize(text);
      return loadCatalog()
        .filter(recipe => {
          if (query.length === 0) {
            return true;
          }
          const inTitle = normalize(recipe.title).includes(query);
          const inIngredients = recipe.ingredients.some(ingredient =>
            normalize(ingredient.name).includes(query),
          );
          return inTitle || inIngredients;
        })
        .map(cloneRecipe);
    });
  },

  getRandom(): Promise<Recipe> {
    return run(() => {
      const recipes = loadCatalog();
      const index = Math.floor(Math.random() * recipes.length);
      const recipe = recipes[index];
      if (!recipe) {
        throw new Error('Le catalogue est vide.');
      }
      return cloneRecipe(recipe);
    });
  },
};
