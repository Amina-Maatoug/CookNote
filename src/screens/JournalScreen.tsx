import { FlatList, Pressable, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { RatingStars } from '@/components/molecules/RatingStars';
import { FeedbackState } from '@/components/organisms/FeedbackState';
import { AppLayout } from '@/components/templates/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { JournalStackParamList } from '@/navigation/types';
import { useJournalStore } from '@/store/useJournalStore';
import { useTheme } from '@/theme/ThemeContext';
import { formatDate } from '@/utils/formatDate';
import { Image } from 'react-native';
import { NO_ENTRIES } from '@/store/selectors';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalHome'>;

export function JournalScreen({ navigation }: Props) {
  const user = useCurrentUser();
  const { colors, spacing } = useTheme();
  const entries = useJournalStore(
    useShallow(state =>
      user ? state.entriesByUser[user.id] ?? NO_ENTRIES : NO_ENTRIES,
    ),
  );

  if (!user) {
    return null;
  }

  return (
    <AppLayout title="Carnet" showProfile>
      <View style={{ padding: spacing.lg }}>
        <AppButton
          label="Nouvelle entrée"
          onPress={() => navigation.navigate('JournalForm')}
        />
      </View>
      <FlatList
        data={entries}
        keyExtractor={item => item.id}
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingBottom: spacing.xl,
          flexGrow: 1,
          gap: spacing.md,
        }}
        ListEmptyComponent={
          <FeedbackState
            mode="empty"
            message="Aucune préparation notée pour le moment."
          />
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate('JournalDetail', { entryId: item.id })
            }
            style={{
              backgroundColor: colors.card,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.border,
              overflow: 'hidden',
            }}
          >
            {item.photoUri ? (
              <Image
                source={{ uri: item.photoUri }}
                style={{ width: '100%', height: 140 }}
                resizeMode="cover"
              />
            ) : null}
            <View style={{ padding: spacing.md, gap: spacing.xs }}>
              <AppText variant="subtitle">{item.recipeTitle}</AppText>
              <AppText muted>{formatDate(item.date)}</AppText>
              <RatingStars value={item.rating} />
            </View>
          </Pressable>
        )}
      />
    </AppLayout>
  );
}
