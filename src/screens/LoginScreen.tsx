import { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { spacing } = useTheme();
  const { login, status, error, clearError } = useAuthStore(
    useShallow(state => ({
      login: state.login,
      status: state.status,
      error: state.error,
      clearError: state.clearError,
    })),
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = async () => {
    await login(email, password);
  };

  return (
    <AppLayout title="Connexion" scroll>
      <AppText variant="title" style={{ marginBottom: spacing.sm }}>
        CookNote
      </AppText>
      <AppText muted style={{ marginBottom: spacing.xl }}>
        Retrouvez vos recettes, courses et notes de cuisine.
      </AppText>
      <AppInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="vous@exemple.fr"
      />
      <AppInput
        label="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        error={error}
      />
      <AppButton
        label={status === 'loading' ? 'Connexion…' : 'Se connecter'}
        disabled={status === 'loading'}
        onPress={() => {
          void submit();
        }}
      />
      <View style={{ height: spacing.lg }} />
      <AppButton
        label="Créer un compte"
        variant="secondary"
        onPress={() => {
          clearError();
          navigation.navigate('Register');
        }}
      />
    </AppLayout>
  );
}
