import { CommonActions } from '@react-navigation/native';
import type { PrivateStackParamList } from '@/navigation/types';

interface Dispatcher {
  dispatch: (action: ReturnType<typeof CommonActions.navigate>) => void;
}

/** Ouvre un écran de la pile privée ; l'action remonte depuis un écran imbriqué. */
export function navigatePrivate<Route extends keyof PrivateStackParamList>(
  navigation: Dispatcher,
  screen: Route,
  params: PrivateStackParamList[Route],
): void {
  navigation.dispatch(CommonActions.navigate(screen, params));
}
