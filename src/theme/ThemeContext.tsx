import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { palette, spacing, typography, type ThemeColors } from '@/theme/tokens';
import type { ThemeMode } from '@/types';

interface ThemeValue {
  mode: ThemeMode;
  colors: ThemeColors;
  spacing: typeof spacing;
  typography: typeof typography;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useAuthStore(state => {
    const userId = state.sessionUserId;
    if (!userId) {
      return 'light' as const;
    }
    return state.themeByUser[userId] ?? 'light';
  });
  const setMode = useAuthStore(state => state.setTheme);
  const value = useMemo<ThemeValue>(
    () => ({
      mode,
      colors: palette[mode],
      spacing,
      typography,
      setMode,
    }),
    [mode, setMode],
  );
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useTheme doit être utilisé dans ThemeProvider.');
  }
  return value;
}
