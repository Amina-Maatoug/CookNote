import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useShoppingStore } from '@/store/useShoppingStore';

const persistApis = [
  useAuthStore.persist,
  useRecipesStore.persist,
  useFavoritesStore.persist,
  useShoppingStore.persist,
  useJournalStore.persist,
];

const allHydrated = () => persistApis.every(api => api.hasHydrated());

/**
 * MMKV est synchrone : la réhydratation peut être déjà terminée avant
 * l'abonnement. On teste donc hasHydrated() en plus d'onFinishHydration().
 */
export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated);

  useEffect(() => {
    const check = () => setHydrated(allHydrated());
    const unsubscribers = persistApis.map(api => api.onFinishHydration(check));
    check();
    return () => unsubscribers.forEach(unsubscribe => unsubscribe());
  }, []);

  return hydrated;
}
