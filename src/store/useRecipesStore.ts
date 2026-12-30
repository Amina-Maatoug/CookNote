import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { RecipeNotFoundError, SimulatedDataError } from '@/repositories/errors';
import { recipeRepository } from '@/repositories/recipeRepository';
import { mmkvStorage } from '@/store/storage';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import type {
  AsyncStatus,
  Category,
  Difficulty,
  Recipe,
  RecipeDraft,
} from '@/types';
import { createId } from '@/utils/ids';
import { deletePhoto, writeTextFile } from '@/utils/photos';
import { isRecipe } from '@/utils/guards';

export interface RecipeFilters {
  difficulty: Difficulty | null;
  maxDuration: number | null;
}

interface RecipesState {
  catalog: Recipe[];
  catalogStatus: AsyncStatus;
  catalogError: string | null;
  recipeOfTheDay: Recipe | null;
  searchResults: Recipe[];
  searchStatus: AsyncStatus;
  searchError: string | null;
  searchToken: number;
  categoryRecipes: Recipe[];
  categoryStatus: AsyncStatus;
  categoryError: string | null;
  detail: Recipe | null;
  detailStatus: AsyncStatus;
  detailError: string | null;
  personalByUser: Record<string, Recipe[]>;
  pendingPhotoUri: string | null;
  loadCatalog: () => Promise<void>;
  drawRandom: () => Promise<void>;
  search: (text: string, filters: RecipeFilters) => Promise<void>;
  loadCategory: (category: Category) => Promise<void>;
  loadDetail: (id: string, userId: string | null) => Promise<void>;
  resolveCatalogRecipe: (
    id: string,
  ) => Promise<{ ok: true; recipe: Recipe } | { ok: false; message: string }>;
  findPersonal: (userId: string, id: string) => Recipe | undefined;
  savePersonal: (
    userId: string,
    draft: RecipeDraft,
    recipeId?: string,
  ) => string;
  deletePersonal: (userId: string, recipeId: string) => void;
  setPendingPhoto: (uri: string) => void;
  consumePendingPhoto: () => void;
  exportPersonal: (userId: string) => Promise<{ path: string; json: string }>;
  importPersonal: (
    userId: string,
    json: string,
  ) => { imported: number; message: string };
  clearUser: (userId: string) => void;
}

function errorMessage(error: unknown): string {
  if (
    error instanceof RecipeNotFoundError ||
    error instanceof SimulatedDataError
  ) {
    return error.message;
  }
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return 'Impossible de charger les données.';
}

function applyFilters(recipes: Recipe[], filters: RecipeFilters): Recipe[] {
  return recipes.filter(recipe => {
    const difficultyOk =
      filters.difficulty == null || recipe.difficulty === filters.difficulty;
    const durationOk =
      filters.maxDuration == null || recipe.durationMin <= filters.maxDuration;
    return difficultyOk && durationOk;
  });
}

export const useRecipesStore = create<RecipesState>()(
  persist(
    (set, get) => ({
      catalog: [],
      catalogStatus: 'idle',
      catalogError: null,
      recipeOfTheDay: null,
      searchResults: [],
      searchStatus: 'idle',
      searchError: null,
      searchToken: 0,
      categoryRecipes: [],
      categoryStatus: 'idle',
      categoryError: null,
      detail: null,
      detailStatus: 'idle',
      detailError: null,
      personalByUser: {},
      pendingPhotoUri: null,
      loadCatalog: async () => {
        set({ catalogStatus: 'loading', catalogError: null });
        try {
          const [catalog, recipeOfTheDay] = await Promise.all([
            recipeRepository.getAll(),
            recipeRepository.getRandom(),
          ]);
          set({ catalog, recipeOfTheDay, catalogStatus: 'success' });
        } catch (error) {
          set({ catalogStatus: 'error', catalogError: errorMessage(error) });
        }
      },
      drawRandom: async () => {
        try {
          const recipeOfTheDay = await recipeRepository.getRandom();
          set({ recipeOfTheDay, catalogError: null });
        } catch (error) {
          set({ catalogError: errorMessage(error) });
        }
      },
      search: async (text, filters) => {
        const token = get().searchToken + 1;
        set({ searchToken: token, searchStatus: 'loading', searchError: null });
        try {
          const results = await recipeRepository.search(text);
          if (get().searchToken !== token) {
            return;
          }
          set({
            searchResults: applyFilters(results, filters),
            searchStatus: 'success',
          });
        } catch (error) {
          if (get().searchToken !== token) {
            return;
          }
          set({ searchStatus: 'error', searchError: errorMessage(error) });
        }
      },
      loadCategory: async category => {
        set({
          categoryStatus: 'loading',
          categoryError: null,
          categoryRecipes: [],
        });
        try {
          const categoryRecipes = await recipeRepository.getByCategory(
            category,
          );
          set({ categoryRecipes, categoryStatus: 'success' });
        } catch (error) {
          set({ categoryStatus: 'error', categoryError: errorMessage(error) });
        }
      },
      loadDetail: async (id, userId) => {
        const personal = userId ? get().findPersonal(userId, id) : undefined;
        if (personal) {
          set({ detail: personal, detailStatus: 'success', detailError: null });
          return;
        }
        const current = get();
        if (current.detail?.id === id && current.detailStatus === 'success') {
          return;
        }
        set({ detailStatus: 'loading', detailError: null });
        try {
          const detail = await recipeRepository.getById(id);
          set({ detail, detailStatus: 'success' });
        } catch (error) {
          set({
            detail: null,
            detailStatus: 'error',
            detailError: errorMessage(error),
          });
        }
      },
      resolveCatalogRecipe: async id => {
        try {
          const recipe = await recipeRepository.getById(id);
          return { ok: true, recipe };
        } catch (error) {
          return { ok: false, message: errorMessage(error) };
        }
      },
      findPersonal: (userId, id) =>
        (get().personalByUser[userId] ?? []).find(recipe => recipe.id === id),
      savePersonal: (userId, draft, recipeId) => {
        const current = get().personalByUser[userId] ?? [];
        const id = recipeId ?? createId('p');
        const recipe: Recipe = { ...draft, id, isPersonal: true };
        const previous = current.find(item => item.id === id);
        if (previous?.photoUri && previous.photoUri !== recipe.photoUri) {
          void deletePhoto(previous.photoUri);
        }
        const exists = previous !== undefined;
        const next = exists
          ? current.map(item => (item.id === id ? recipe : item))
          : [recipe, ...current];
        set({
          personalByUser: { ...get().personalByUser, [userId]: next },
          detail: recipe,
        });
        return id;
      },
      deletePersonal: (userId, recipeId) => {
        const current = get().personalByUser[userId] ?? [];
        void deletePhoto(
          current.find(recipe => recipe.id === recipeId)?.photoUri,
        );
        useFavoritesStore.getState().remove(userId, recipeId);
        set({
          personalByUser: {
            ...get().personalByUser,
            [userId]: current.filter(recipe => recipe.id !== recipeId),
          },
        });
      },
      setPendingPhoto: uri => set({ pendingPhotoUri: uri }),
      consumePendingPhoto: () => set({ pendingPhotoUri: null }),
      exportPersonal: async userId => {
        const recipes = get().personalByUser[userId] ?? [];
        const json = JSON.stringify(recipes, null, 2);
        const path = await writeTextFile(`recettes-${userId}.json`, json);
        return { path, json };
      },
      importPersonal: (userId, json) => {
        let parsed: unknown;
        try {
          parsed = JSON.parse(json);
        } catch {
          return { imported: 0, message: 'Le JSON est illisible.' };
        }
        if (!Array.isArray(parsed)) {
          return {
            imported: 0,
            message: 'Le fichier doit contenir un tableau.',
          };
        }
        const importedRecipes: Recipe[] = [];
        for (const item of parsed) {
          if (!isRecipe(item)) {
            return {
              imported: 0,
              message: 'Une recette du fichier est invalide.',
            };
          }
          importedRecipes.push({
            ...item,
            id: createId('p'),
            isPersonal: true,
            image: '',
            photoUri: null,
          });
        }
        const current = get().personalByUser[userId] ?? [];
        set({
          personalByUser: {
            ...get().personalByUser,
            [userId]: [...importedRecipes, ...current],
          },
        });
        return {
          imported: importedRecipes.length,
          message: `${importedRecipes.length} recette(s) importée(s).`,
        };
      },
      clearUser: userId => {
        for (const recipe of get().personalByUser[userId] ?? []) {
          void deletePhoto(recipe.photoUri);
        }
        const personalByUser = { ...get().personalByUser };
        delete personalByUser[userId];
        set({ personalByUser });
      },
    }),
    {
      name: 'cooknote-recipes',
      storage: mmkvStorage,
      partialize: state => ({ personalByUser: state.personalByUser }),
    },
  ),
);
