import { Alert, Image, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { RatingStars } from '@/components/molecules/RatingStars';
import { FeedbackState } from '@/components/organisms/FeedbackState';
import { AppLayout } from '@/components/templates/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { JournalStackParamList } from '@/navigation/types';
import { useJournalStore } from '@/store/useJournalStore';
import { formatDate } from '@/utils/formatDate';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalDetail'>;

export function JournalDetailScreen({ route, navigation }: Props) {
  const user = useCurrentUser();
  const removeEntry = useJournalStore(state => state.removeEntry);
  const entry = useJournalStore(state => {
    if (!user) {
      return undefined;
    }
    return (state.entriesByUser[user.id] ?? []).find(
      item => item.id === route.params.entryId,
    );
  });

  if (!user) {
    return null;
  }
  if (!entry) {
    return (
      <AppLayout title="Entrée" showProfile>
        <FeedbackState mode="empty" message="Cette entrée n’existe plus." />
      </AppLayout>
    );
  }

  return (
    <AppLayout title={entry.recipeTitle} scroll showProfile>
      <Image
        source={{ uri: entry.photoUri }}
        style={{ width: '100%', height: 240, borderRadius: 16 }}
      />
      <View style={{ height: 12 }} />
      <AppText muted>{formatDate(entry.date)}</AppText>
      <RatingStars value={entry.rating} />
      <AppText style={{ marginTop: 16 }}>
        {entry.comment.length > 0 ? entry.comment : 'Pas de commentaire.'}
      </AppText>
      <View style={{ height: 24 }} />
      <AppButton
        label="Supprimer l’entrée"
        variant="danger"
        onPress={() =>
          Alert.alert('Supprimer', 'Retirer cette entrée du carnet ?', [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Supprimer',
              style: 'destructive',
              onPress: () => {
                removeEntry(user.id, entry.id);
                navigation.goBack();
              },
            },
          ])
        }
      />
    </AppLayout>
  );
}
