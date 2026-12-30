import { useState } from 'react';
import { Alert, Share, Switch, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { AppLayout } from '@/components/templates/AppLayout';
import { useAverageRating } from '@/hooks/useAverageRating';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useAuthStore } from '@/store/useAuthStore';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';

export function ProfileScreen() {
  const user = useCurrentUser();
  const { colors, spacing, mode, setMode } = useTheme();
  const average = useAverageRating();
  const { logout, deleteAccount, simulate, setSimulate } = useAuthStore(
    useShallow(state => ({
      logout: state.logout,
      deleteAccount: state.deleteAccount,
      simulate: user ? state.simulateErrorsByUser[user.id] === true : false,
      setSimulate: state.setSimulateErrorsForCurrentUser,
    })),
  );
  const favoriteCount = useFavoritesStore(state =>
    user ? (state.idsByUser[user.id] ?? []).length : 0,
  );
  const createdCount = useRecipesStore(state =>
    user ? (state.personalByUser[user.id] ?? []).length : 0,
  );
  const cookedCount = useJournalStore(state =>
    user ? (state.entriesByUser[user.id] ?? []).length : 0,
  );
  const { exportPersonal, importPersonal } = useRecipesStore(
    useShallow(state => ({
      exportPersonal: state.exportPersonal,
      importPersonal: state.importPersonal,
    })),
  );
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState<string | null>(null);

  if (!user) {
    return null;
  }

  return (
    <AppLayout title="Profil" scroll>
      <AppText variant="title">{user.name}</AppText>
      <AppText muted>{user.email}</AppText>
      <View style={{ height: spacing.lg }} />
      <AppText variant="subtitle">Thème</AppText>
      <View
        style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}
      >
        <View style={{ flex: 1 }}>
          <AppButton
            label="Clair"
            variant={mode === 'light' ? 'primary' : 'secondary'}
            onPress={() => setMode('light')}
          />
        </View>
        <View style={{ flex: 1 }}>
          <AppButton
            label="Sombre"
            variant={mode === 'dark' ? 'primary' : 'secondary'}
            onPress={() => setMode('dark')}
          />
        </View>
      </View>
      <View style={{ height: spacing.lg }} />
      <AppText variant="subtitle">Statistiques</AppText>
      <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <StatCard label="Favoris" value={favoriteCount} />
          <StatCard label="Recettes créées" value={createdCount} />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <StatCard label="Plats réalisés" value={cookedCount} />
          <StatCard
            label="Note moyenne"
            value={average == null ? '—' : average.toFixed(1)}
          />
        </View>
      </View>
      <View style={{ height: spacing.lg }} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <AppText>Simuler des erreurs</AppText>
        <Switch
          value={simulate}
          onValueChange={setSimulate}
          trackColor={{ true: colors.primary, false: colors.border }}
        />
      </View>
      <AppText muted style={{ marginTop: spacing.sm }}>
        Une requête du catalogue sur trois échoue, pour montrer l’état d’erreur
        et le bouton Réessayer.
      </AppText>
      <View style={{ height: spacing.xl }} />
      <AppButton
        label="Exporter mes recettes"
        variant="secondary"
        onPress={() => {
          void (async () => {
            try {
              const result = await exportPersonal(user.id);
              await Share.share({
                message: result.json,
                title: 'Mes recettes CookNote',
              });
              setMessage(`Fichier enregistré : ${result.path}`);
            } catch {
              setMessage('Export impossible.');
            }
          })();
        }}
      />
      <View style={{ height: spacing.md }} />
      <AppInput
        label="Importer un JSON de recettes"
        value={importText}
        onChangeText={setImportText}
        multiline
        placeholder='[{"id":"p-1","title":"..."}]'
      />
      <AppButton
        label="Importer"
        variant="secondary"
        onPress={() => {
          const result = importPersonal(user.id, importText);
          setMessage(result.message);
          if (result.imported > 0) {
            setImportText('');
          }
        }}
      />
      {message ? (
        <AppText style={{ marginTop: spacing.md }}>{message}</AppText>
      ) : null}
      <View style={{ height: spacing.xl }} />
      <AppButton label="Se déconnecter" variant="secondary" onPress={logout} />
      <View style={{ height: spacing.sm }} />
      <AppButton
        label="Supprimer mon compte"
        variant="danger"
        onPress={() =>
          Alert.alert(
            'Supprimer le compte',
            'Les recettes, favoris, courses et le carnet de ce compte seront effacés.',
            [
              { text: 'Annuler', style: 'cancel' },
              {
                text: 'Supprimer',
                style: 'destructive',
                onPress: deleteAccount,
              },
            ],
          )
        }
      />
    </AppLayout>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        minHeight: 104,
        justifyContent: 'space-between',
        padding: spacing.md,
        borderRadius: 18,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <AppText
        variant="title"
        numberOfLines={1}
        style={{ color: colors.primary }}
      >
        {value}
      </AppText>
      <AppText variant="caption" muted numberOfLines={2}>
        {label}
      </AppText>
    </View>
  );
}
