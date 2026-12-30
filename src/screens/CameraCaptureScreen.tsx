import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import type { PrivateStackParamList } from '@/navigation/types';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import { persistPhoto } from '@/utils/photos';

type Props = NativeStackScreenProps<PrivateStackParamList, 'CameraCapture'>;

export function CameraCaptureScreen({ navigation, route }: Props) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission, canRequestPermission } =
    useCameraPermission();
  const photoOutput = usePhotoOutput();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const target = route.params.target;

  const capture = async () => {
    setBusy(true);
    setError(null);
    try {
      const photo = await photoOutput.capturePhotoToFile(
        { flashMode: 'off' },
        {},
      );
      const stored = await persistPhoto(photo.filePath);
      if (target === 'recipe') {
        useRecipesStore.getState().setPendingPhoto(stored);
      } else {
        useJournalStore.getState().setPendingPhoto(stored);
      }
      navigation.goBack();
    } catch {
      setError('La photo n’a pas pu être prise.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#000',
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      {hasPermission && device ? (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isFocused}
          outputs={[photoOutput]}
        />
      ) : (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            padding: spacing.xl,
            gap: spacing.md,
          }}
        >
          <AppText style={{ color: '#FFFFFF', textAlign: 'center' }}>
            {!hasPermission
              ? 'CookNote a besoin de la caméra pour photographier vos plats.'
              : 'Aucune caméra arrière n’est disponible.'}
          </AppText>
          {!hasPermission && canRequestPermission ? (
            <AppButton
              label="Autoriser la caméra"
              onPress={() => {
                void requestPermission();
              }}
            />
          ) : null}
          {!hasPermission && !canRequestPermission ? (
            <AppButton
              label="Ouvrir les réglages"
              onPress={() => Linking.openSettings()}
            />
          ) : null}
        </View>
      )}
      <View style={{ marginTop: 'auto', padding: spacing.lg, gap: spacing.sm }}>
        {error ? (
          <AppText style={{ color: colors.danger, textAlign: 'center' }}>
            {error}
          </AppText>
        ) : null}
        {hasPermission && device ? (
          <AppButton
            label={busy ? 'Capture…' : 'Prendre la photo'}
            disabled={busy}
            onPress={() => void capture()}
          />
        ) : null}
        <AppButton
          label="Fermer"
          variant="secondary"
          onPress={() => navigation.goBack()}
        />
      </View>
    </View>
  );
}
