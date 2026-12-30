import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';

export function clearUserData(userId: string): void {
  useFavoritesStore.getState().clearUser(userId);
  useRecipesStore.getState().clearUser(userId);
  useShoppingStore.getState().clearUser(userId);
  useJournalStore.getState().clearUser(userId);
}
