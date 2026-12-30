import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { JournalStackParamList } from '@/navigation/types';
import { JournalDetailScreen } from '@/screens/JournalDetailScreen';
import { JournalFormScreen } from '@/screens/JournalFormScreen';
import { JournalScreen } from '@/screens/JournalScreen';

const Stack = createNativeStackNavigator<JournalStackParamList>();

export function JournalStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="JournalHome" component={JournalScreen} />
      <Stack.Screen name="JournalForm" component={JournalFormScreen} />
      <Stack.Screen name="JournalDetail" component={JournalDetailScreen} />
    </Stack.Navigator>
  );
}
