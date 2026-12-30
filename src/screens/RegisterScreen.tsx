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
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordConfirm,
} from '@/utils/validators';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;
type Field = 'name' | 'email' | 'password' | 'confirm';

const EMPTY_ERRORS: Record<Field, string | null> = {
  name: null,
  email: null,
  password: null,
  confirm: null,
};

export function RegisterScreen({ navigation }: Props) {
  const { spacing } = useTheme();
  const { register, status } = useAuthStore(
    useShallow(state => ({
      register: state.register,
      status: state.status,
    })),
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState(EMPTY_ERRORS);

  const setFieldError = (field: Field, message: string | null) => {
    setErrors(current => ({ ...current, [field]: message }));
  };

  const validateField = (field: Field) => {
    if (field === 'name') {
      setFieldError('name', validateName(name));
    } else if (field === 'email') {
      setFieldError('email', validateEmail(email));
    } else if (field === 'password') {
      setFieldError('password', validatePassword(password));
    } else {
      setFieldError('confirm', validatePasswordConfirm(password, confirm));
    }
  };

  const submit = async () => {
    const next = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: validatePasswordConfirm(password, confirm),
    };
    setErrors(next);
    if (next.name || next.email || next.password || next.confirm) {
      return;
    }
    const result = await register({ name, email, password, confirm });
    if (!result.ok && result.field) {
      setFieldError(result.field, result.message);
    } else if (!result.ok) {
      setFieldError('email', result.message);
    }
  };

  return (
    <AppLayout title="Inscription" scroll>
      <AppText variant="title" style={{ marginBottom: spacing.lg }}>
        Créer un compte
      </AppText>
      <AppInput
        label="Nom"
        value={name}
        onChangeText={value => {
          setName(value);
          setFieldError('name', null);
        }}
        onBlur={() => validateField('name')}
        error={errors.name}
        autoCapitalize="words"
      />
      <AppInput
        label="Email"
        value={email}
        onChangeText={value => {
          setEmail(value);
          setFieldError('email', null);
        }}
        onBlur={() => validateField('email')}
        error={errors.email}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <AppInput
        label="Mot de passe"
        value={password}
        onChangeText={value => {
          setPassword(value);
          setFieldError('password', null);
        }}
        onBlur={() => validateField('password')}
        error={errors.password}
        secureTextEntry
        autoCapitalize="none"
        placeholder="8 caractères minimum"
      />
      <AppInput
        label="Confirmation"
        value={confirm}
        onChangeText={value => {
          setConfirm(value);
          setFieldError('confirm', null);
        }}
        onBlur={() => validateField('confirm')}
        error={errors.confirm}
        secureTextEntry
        autoCapitalize="none"
      />
      <View style={{ height: spacing.sm }} />
      <AppButton
        label={status === 'loading' ? 'Création…' : 'Créer mon compte'}
        disabled={status === 'loading'}
        onPress={() => {
          void submit();
        }}
      />
      <View style={{ height: spacing.md }} />
      <AppButton
        label="J'ai déjà un compte"
        variant="ghost"
        onPress={() => navigation.navigate('Login')}
      />
    </AppLayout>
  );
}
