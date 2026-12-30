import { useEffect } from 'react';
import { StatusBar, View } from 'react-native';
import { hide } from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useStoresHydrated } from '@/store/hydration';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';

function BootGate() {
  const hydrated = useStoresHydrated();
  const { mode, colors } = useTheme();

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    hide({ fade: true }).catch(() => undefined);
  }, [hydrated]);

  if (!hydrated) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  return (
    <>
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
      />
      <RootNavigator />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <BootGate />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
