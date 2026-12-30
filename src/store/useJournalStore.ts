import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { mmkvStorage } from '@/store/storage';
import type { JournalEntry } from '@/types';
import { createId } from '@/utils/ids';
import { deletePhoto } from '@/utils/photos';

export interface JournalDraft {
  recipeId: string;
  recipeTitle: string;
  photoUri: string;
  rating: number;
  comment: string;
}

interface JournalState {
  entriesByUser: Record<string, JournalEntry[]>;
  pendingPhotoUri: string | null;
  pendingRecipeId: string | null;
  addEntry: (userId: string, draft: JournalDraft) => string;
  removeEntry: (userId: string, entryId: string) => void;
  setPendingPhoto: (uri: string) => void;
  consumePendingPhoto: () => void;
  setPendingRecipeId: (recipeId: string) => void;
  consumePendingRecipeId: () => void;
  clearUser: (userId: string) => void;
}

export function selectAverageRating(userId: string | null) {
  return (state: JournalState): number | null => {
    const entries = userId == null ? [] : state.entriesByUser[userId] ?? [];
    if (entries.length === 0) {
      return null;
    }
    const sum = entries.reduce((total, entry) => total + entry.rating, 0);
    return Math.round((sum / entries.length) * 10) / 10;
  };
}

export const useJournalStore = create<JournalState>()(
  persist(
    (set, get) => ({
      entriesByUser: {},
      pendingPhotoUri: null,
      pendingRecipeId: null,
      addEntry: (userId, draft) => {
        const entry: JournalEntry = {
          id: createId('j'),
          userId,
          recipeId: draft.recipeId,
          recipeTitle: draft.recipeTitle,
          photoUri: draft.photoUri,
          date: new Date().toISOString(),
          rating: draft.rating,
          comment: draft.comment.trim(),
        };
        const current = get().entriesByUser[userId] ?? [];
        set({
          entriesByUser: {
            ...get().entriesByUser,
            [userId]: [entry, ...current],
          },
        });
        return entry.id;
      },
      removeEntry: (userId, entryId) => {
        const current = get().entriesByUser[userId] ?? [];
        void deletePhoto(current.find(entry => entry.id === entryId)?.photoUri);
        set({
          entriesByUser: {
            ...get().entriesByUser,
            [userId]: current.filter(entry => entry.id !== entryId),
          },
        });
      },
      setPendingPhoto: uri => set({ pendingPhotoUri: uri }),
      consumePendingPhoto: () => set({ pendingPhotoUri: null }),
      setPendingRecipeId: recipeId => set({ pendingRecipeId: recipeId }),
      consumePendingRecipeId: () => set({ pendingRecipeId: null }),
      clearUser: userId => {
        for (const entry of get().entriesByUser[userId] ?? []) {
          void deletePhoto(entry.photoUri);
        }
        const entriesByUser = { ...get().entriesByUser };
        delete entriesByUser[userId];
        set({ entriesByUser });
      },
    }),
    {
      name: 'cooknote-journal',
      storage: mmkvStorage,
      partialize: state => ({ entriesByUser: state.entriesByUser }),
    },
  ),
);
