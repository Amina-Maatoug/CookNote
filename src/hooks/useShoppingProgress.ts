import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '@/store/useAuthStore';
import {
  selectShoppingProgress,
  useShoppingStore,
} from '@/store/useShoppingStore';
import type { ShoppingProgress } from '@/types';

export function useShoppingProgress(): ShoppingProgress {
  const userId = useAuthStore(state => state.sessionUserId);
  return useShoppingStore(useShallow(selectShoppingProgress(userId)));
}
