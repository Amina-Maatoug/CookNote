import { useCallback, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import {
  useBarcodeScannerOutput,
  type Barcode,
  type TargetBarcodeFormat,
} from 'react-native-vision-camera-barcode-scanner';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import type { PrivateStackParamList } from '@/navigation/types';
import { useJournalStore } from '@/store/useJournalStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { useTheme } from '@/theme/ThemeContext';
import { parseRecipeQr } from '@/utils/qr';

type Props = NativeStackScreenProps<PrivateStackParamList, 'Scan'>;

// Constante : un nouveau tableau à chaque rendu recréerait le scanner.
const QR_FORMATS: TargetBarcodeFormat[] = ['qr-code'];

export function ScanScreen({ navigation, route }: Props) {
  const { spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const user = useCurrentUser();
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission, canRequestPermission } =
    useCameraPermission();
  const [message, setMessage] = useState<string | null>(null);
  const handled = useRef(false);
  const purpose = route.params.purpose;

  const onBarcodeScanned = useCallback(
    (barcodes: Barcode[]) => {
      if (handled.current) {
        return;
      }
      const value = barcodes[0]?.rawValue;
      if (!value) {
        return;
      }
      handled.current = true;
      const recipeId = parseRecipeQr(value);
      if (!recipeId) {
        handled.current = false;
        setMessage('Ce QR code ne contient pas une recette CookNote.');
        return;
      }
      void (async () => {
        const personal = user
          ? useRecipesStore.getState().findPersonal(user.id, recipeId)
          : undefined;
        if (!personal) {
          const resolved = await useRecipesStore
            .getState()
            .resolveCatalogRecipe(recipeId);
          if (!resolved.ok) {
            handled.current = false;
            setMessage(resolved.message);
            return;
          }
        }
        if (purpose === 'journal') {
          useJournalStore.getState().setPendingRecipeId(recipeId);
          navigation.goBack();
          return;
        }
        navigation.navigate('Tabs', {
          screen: 'DiscoverTab',
          params: { screen: 'RecipeDetail', params: { recipeId } },
        });
      })();
    },
    [navigation, purpose, user],
  );

  const scannerOutput = useBarcodeScannerOutput({
    barcodeFormats: QR_FORMATS,
    onBarcodeScanned,
    onError: () => setMessage('Le scanner a rencontré une erreur.'),
  });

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
          outputs={[scannerOutput]}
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
            La caméra sert à lire un QR code cooknote://recipe/identifiant.
          </AppText>
          {!hasPermission && canRequestPermission ? (
            <AppButton
              label="Autoriser la caméra"
              onPress={() => void requestPermission()}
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
      <View
        style={{
          marginTop: 'auto',
          padding: spacing.lg,
          gap: spacing.sm,
          backgroundColor: 'rgba(0,0,0,0.45)',
        }}
      >
        <AppText style={{ color: '#FFFFFF', textAlign: 'center' }}>
          {message ?? 'Cadrez le QR code de la recette.'}
        </AppText>
        <AppButton
          label="Fermer"
          variant="secondary"
          onPress={() => navigation.goBack()}
        />
      </View>
    </View>
  );
}
