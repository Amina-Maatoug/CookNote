import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mmkvStorage } from '@/store/storage';

interface FavoritesState {
  idsByUser: Record<string, string[]>;
  toggle: (userId: string, recipeId: string) => void;
  remove: (userId: string, recipeId: string) => void;
  clearUser: (userId: string) => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      idsByUser: {},
      toggle: (userId, recipeId) => {
        const current = get().idsByUser[userId] ?? [];
        const next = current.includes(recipeId)
          ? current.filter(id => id !== recipeId)
          : [recipeId, ...current];
        set({ idsByUser: { ...get().idsByUser, [userId]: next } });
      },
      remove: (userId, recipeId) => {
        const current = get().idsByUser[userId] ?? [];
        set({
          idsByUser: {
            ...get().idsByUser,
            [userId]: current.filter(id => id !== recipeId),
          },
        });
      },
      clearUser: userId => {
        const idsByUser = { ...get().idsByUser };
        delete idsByUser[userId];
        set({ idsByUser });
      },
    }),
    {
      name: 'cooknote-favorites',
      storage: mmkvStorage,
      partialize: state => ({ idsByUser: state.idsByUser }),
    },
  ),
);
