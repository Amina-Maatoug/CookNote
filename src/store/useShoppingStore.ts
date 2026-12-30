import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mmkvStorage } from '@/store/storage';
import type { Recipe, ShoppingItem, ShoppingProgress } from '@/types';
import { createId } from '@/utils/ids';
import { scaleQuantity } from '@/utils/scaleQuantity';

interface ShoppingState {
  itemsByUser: Record<string, ShoppingItem[]>;
  addFromRecipe: (userId: string, recipe: Recipe, servings: number) => void;
  toggleItem: (userId: string, itemId: string) => void;
  removeChecked: (userId: string) => void;
  clear: (userId: string) => void;
  clearUser: (userId: string) => void;
}

function ingredientKey(name: string, unit: string): string {
  return `${name.trim().toLowerCase()}|${unit.trim().toLowerCase()}`;
}

export function selectShoppingProgress(userId: string | null) {
  return (state: ShoppingState): ShoppingProgress => {
    const items = userId == null ? [] : state.itemsByUser[userId] ?? [];
    const bought = items.reduce(
      (count, item) => count + (item.checked ? 1 : 0),
      0,
    );
    return { bought, total: items.length };
  };
}

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set, get) => ({
      itemsByUser: {},
      addFromRecipe: (userId, recipe, servings) => {
        const next = [...(get().itemsByUser[userId] ?? [])];
        for (const ingredient of recipe.ingredients) {
          const quantity = scaleQuantity(
            ingredient.quantity,
            recipe.servings,
            servings,
          );
          const key = ingredientKey(ingredient.name, ingredient.unit);
          const index = next.findIndex(
            item =>
              item.recipeId === recipe.id &&
              !item.checked &&
              ingredientKey(item.name, item.unit) === key,
          );
          const existing = index >= 0 ? next[index] : undefined;
          if (existing) {
            next[index] = {
              ...existing,
              quantity: Math.round((existing.quantity + quantity) * 100) / 100,
            };
          } else {
            next.push({
              id: createId('s'),
              userId,
              recipeId: recipe.id,
              recipeTitle: recipe.title,
              name: ingredient.name,
              quantity,
              unit: ingredient.unit,
              checked: false,
            });
          }
        }
        set({ itemsByUser: { ...get().itemsByUser, [userId]: next } });
      },
      toggleItem: (userId, itemId) => {
        const current = get().itemsByUser[userId] ?? [];
        set({
          itemsByUser: {
            ...get().itemsByUser,
            [userId]: current.map(item =>
              item.id === itemId ? { ...item, checked: !item.checked } : item,
            ),
          },
        });
      },
      removeChecked: userId => {
        const current = get().itemsByUser[userId] ?? [];
        set({
          itemsByUser: {
            ...get().itemsByUser,
            [userId]: current.filter(item => !item.checked),
          },
        });
      },
      clear: userId => {
        set({ itemsByUser: { ...get().itemsByUser, [userId]: [] } });
      },
      clearUser: userId => {
        const itemsByUser = { ...get().itemsByUser };
        delete itemsByUser[userId];
        set({ itemsByUser });
      },
    }),
    {
      name: 'cooknote-shopping',
      storage: mmkvStorage,
      partialize: state => ({ itemsByUser: state.itemsByUser }),
    },
  ),
);
