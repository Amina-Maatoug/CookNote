import { useAuthStore } from '@/store/useAuthStore';
import { selectAverageRating, useJournalStore } from '@/store/useJournalStore';

export function useAverageRating(): number | null {
  const userId = useAuthStore(state => state.sessionUserId);
  return useJournalStore(selectAverageRating(userId));
}
