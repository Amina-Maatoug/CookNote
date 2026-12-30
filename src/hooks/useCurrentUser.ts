import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types';

export function useCurrentUser(): User | null {
  const userId = useAuthStore(state => state.sessionUserId);
  const users = useAuthStore(state => state.users);
  if (!userId) {
    return null;
  }
  return users.find(user => user.id === userId) ?? null;
}
