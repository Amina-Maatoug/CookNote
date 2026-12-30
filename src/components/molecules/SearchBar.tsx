import { TextInput, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export function SearchBar({ value, onChangeText }: SearchBarProps) {
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: spacing.xl,
      }}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Titre ou ingrédient"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        style={{ color: colors.text, fontSize: 16, minHeight: 48 }}
      />
    </View>
  );
}
