import { useState } from 'react';
import {
  Pressable,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import { AppIcon } from '@/components/atoms/AppIcon';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/ThemeContext';

interface AppInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  error?: string | null;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  placeholder?: string;
  multiline?: boolean;
}

export function AppInput({
  label,
  value,
  onChangeText,
  onBlur,
  error,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'sentences',
  placeholder,
  multiline,
}: AppInputProps) {
  const { colors, spacing } = useTheme();
  const [showSecureTextEntry, setShowSecureTextEntry] = useState(false);
  return (
    <View style={{ marginBottom: spacing.md }}>
      <AppText
        variant="caption"
        style={{ marginBottom: spacing.xs, fontWeight: '600' }}
      >
        {label}
      </AppText>
      <View
        style={{
          backgroundColor: colors.surface,
          borderColor: error ? colors.danger : colors.border,
          borderWidth: 1,
          borderRadius: 16,
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          paddingHorizontal: spacing.md,
          paddingVertical: multiline ? spacing.md : 0,
          minHeight: multiline ? 104 : 52,
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          secureTextEntry={secureTextEntry && !showSecureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          multiline={multiline}
          style={{
            flex: 1,
            color: colors.text,
            paddingVertical: multiline ? 0 : spacing.md,
            fontSize: 16,
            textAlignVertical: multiline ? 'top' : 'center',
            minHeight: multiline ? 76 : 50,
          }}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              showSecureTextEntry
                ? 'Masquer le mot de passe'
                : 'Afficher le mot de passe'
            }
            accessibilityState={{ selected: showSecureTextEntry }}
            hitSlop={8}
            onPress={() =>
              setShowSecureTextEntry(current => !current)
            }
            style={{
              paddingLeft: spacing.sm,
              paddingVertical: spacing.sm,
            }}
          >
            <AppIcon
              name={showSecureTextEntry ? 'eye-off' : 'eye'}
              size={22}
              color={colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText
          variant="caption"
          style={{ color: colors.danger, marginTop: spacing.xs }}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
