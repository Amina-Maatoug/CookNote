import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { setSimulateErrors } from '@/repositories/recipeRepository';
import { mmkvStorage } from '@/store/storage';
import { clearUserData } from '@/store/userData';
import type { AsyncStatus, ThemeMode, User } from '@/types';
import { createId } from '@/utils/ids';
import { hashPassword, verifyPassword } from '@/utils/password';
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordConfirm,
} from '@/utils/validators';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirm: string;
}

export type AuthResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      field?: 'name' | 'email' | 'password' | 'confirm';
    };

interface AuthState {
  users: User[];
  sessionUserId: string | null;
  themeByUser: Record<string, ThemeMode>;
  simulateErrorsByUser: Record<string, boolean>;
  status: AsyncStatus;
  error: string | null;
  register: (input: RegisterInput) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  clearError: () => void;
  logout: () => void;
  deleteAccount: () => void;
  setTheme: (mode: ThemeMode) => void;
  setSimulateErrorsForCurrentUser: (enabled: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [],
      sessionUserId: null,
      themeByUser: {},
      simulateErrorsByUser: {},
      status: 'idle',
      error: null,
      register: async input => {
        const nameError = validateName(input.name);
        if (nameError) {
          set({ status: 'error', error: nameError });
          return { ok: false, message: nameError, field: 'name' };
        }
        const emailError = validateEmail(input.email);
        if (emailError) {
          set({ status: 'error', error: emailError });
          return { ok: false, message: emailError, field: 'email' };
        }
        const passwordError = validatePassword(input.password);
        if (passwordError) {
          set({ status: 'error', error: passwordError });
          return { ok: false, message: passwordError, field: 'password' };
        }
        const confirmError = validatePasswordConfirm(
          input.password,
          input.confirm,
        );
        if (confirmError) {
          set({ status: 'error', error: confirmError });
          return { ok: false, message: confirmError, field: 'confirm' };
        }
        const email = input.email.trim().toLowerCase();
        const alreadyUsed = get().users.some(user => user.email === email);
        if (alreadyUsed) {
          const message = 'Cet email est déjà utilisé.';
          set({ status: 'error', error: message });
          return { ok: false, message, field: 'email' };
        }
        set({ status: 'loading', error: null });
        try {
          const { hash, salt } = await hashPassword(input.password);
          const user: User = {
            id: createId('u'),
            name: input.name.trim(),
            email,
            passwordHash: hash,
            passwordSalt: salt,
          };
          set({
            users: [...get().users, user],
            sessionUserId: user.id,
            status: 'success',
            error: null,
          });
          return { ok: true };
        } catch {
          const message = 'Inscription impossible.';
          set({ status: 'error', error: message });
          return { ok: false, message };
        }
      },
      login: async (email, password) => {
        set({ status: 'loading', error: null });
        try {
          const normalized = email.trim().toLowerCase();
          const user = get().users.find(item => item.email === normalized);
          const valid =
            user != null &&
            (await verifyPassword(
              password,
              user.passwordHash,
              user.passwordSalt,
            ));
          if (!user || !valid) {
            const message = 'Identifiants incorrects';
            set({ status: 'error', error: message });
            return { ok: false, message };
          }
          set({ sessionUserId: user.id, status: 'success', error: null });
          return { ok: true };
        } catch {
          const message = 'Identifiants incorrects';
          set({ status: 'error', error: message });
          return { ok: false, message };
        }
      },
      clearError: () => set({ status: 'idle', error: null }),
      logout: () => {
        set({ sessionUserId: null, status: 'idle', error: null });
      },
      deleteAccount: () => {
        const { sessionUserId, users, themeByUser, simulateErrorsByUser } =
          get();
        if (!sessionUserId) {
          return;
        }
        clearUserData(sessionUserId);
        const nextThemes = { ...themeByUser };
        delete nextThemes[sessionUserId];
        const nextFlags = { ...simulateErrorsByUser };
        delete nextFlags[sessionUserId];
        set({
          users: users.filter(user => user.id !== sessionUserId),
          sessionUserId: null,
          themeByUser: nextThemes,
          simulateErrorsByUser: nextFlags,
          status: 'idle',
          error: null,
        });
      },
      setTheme: mode => {
        const userId = get().sessionUserId;
        if (!userId) {
          return;
        }
        set({
          themeByUser: {
            ...get().themeByUser,
            [userId]: mode,
          },
        });
      },
      setSimulateErrorsForCurrentUser: enabled => {
        const userId = get().sessionUserId;
        if (!userId) {
          return;
        }
        set({
          simulateErrorsByUser: {
            ...get().simulateErrorsByUser,
            [userId]: enabled,
          },
        });
      },
    }),
    {
      name: 'cooknote-auth',
      storage: mmkvStorage,
      partialize: state => ({
        users: state.users,
        sessionUserId: state.sessionUserId,
        themeByUser: state.themeByUser,
        simulateErrorsByUser: state.simulateErrorsByUser,
      }),
    },
  ),
);

/** Le repository suit le réglage « Simuler des erreurs » de l'utilisateur connecté. */
function syncSimulatedErrors(state: AuthState): void {
  const userId = state.sessionUserId;
  setSimulateErrors(
    userId != null && state.simulateErrorsByUser[userId] === true,
  );
}

useAuthStore.subscribe(syncSimulatedErrors);
syncSimulatedErrors(useAuthStore.getState());
