import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppTabs } from '@/navigation/AppTabs';
import type { PrivateStackParamList } from '@/navigation/types';
import { CameraCaptureScreen } from '@/screens/CameraCaptureScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { ScanScreen } from '@/screens/ScanScreen';

const Stack = createNativeStackNavigator<PrivateStackParamList>();

export function PrivateNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={AppTabs} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen
        name="Scan"
        component={ScanScreen}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen
        name="CameraCapture"
        component={CameraCaptureScreen}
        options={{ presentation: 'fullScreenModal' }}
      />
    </Stack.Navigator>
  );
}
