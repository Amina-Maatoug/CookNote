# CookNote

Recettes, liste de courses et carnet de cuisine pour étudiants. Application 100 % locale.

- **Type de projet :** React Native CLI (TypeScript strict), sans Expo.
- **Navigation :** React Navigation 7 (stacks imbriqués, onglets, modales), avec des `ParamList` typées.
- **État et stockage :** Zustand (`persist`) et MMKV.
- **Plateforme testée :** Android (le dossier `ios/` n'est pas configuré).

## Prérequis

Node 22.13 ou plus, JDK 17, Android Studio (SDK Platform 37, Build-Tools 37.0.0, Platform-Tools, NDK 28.2.13676358), téléphone Android 64 bits.
Variables d'environnement : `JAVA_HOME` et `ANDROID_HOME`.

Sous Windows, placez le projet dans un chemin court sans espaces ni parenthèses (ex. `C:\dev\CookNote`).

## Lancer en développement (téléphone en USB, débogage activé)

```sh
npm ci
adb devices          # le téléphone doit apparaître comme « device »
npm start            # terminal 1
npm run android      # terminal 2
```

## Générer l'APK (fonctionne sans ordinateur)

```sh
cd android
gradlew.bat assembleRelease        # Linux/macOS : ./gradlew assembleRelease
```

APK : `android/app/build/outputs/apk/release/app-release.apk` (signé avec la clé de debug, suffisant pour la démo).

## Vérifications

```sh
npx tsc --noEmit
npm test             # tests unitaires et parcours complet (modules natifs simulés)
```

QR codes de test : dossier `docs/qr/`.

## Architecture

```
écrans -> stores Zustand -> recipeRepository -> assets/data/recipes.json
                         -> persist -> MMKV
```

- `src/components` : atoms, molecules, organisms, templates (`AppLayout`).
- `src/store` : auth (avec thème et réglage d'erreurs), recettes, favoris, courses, carnet.
- Les données sont séparées par utilisateur (`xxxByUser[userId]`).
- Les photos sont copiées dans le dossier de documents de l'application.
- Les images du catalogue sont des illustrations, déclarées dans `src/utils/recipeImages.ts`.

## Limites de l'authentification locale

Le mot de passe est haché (PBKDF2 et sel aléatoire), jamais stocké en clair. Sans serveur, cela ne protège pas contre une personne qui contrôle le téléphone.

## Captures d'écran

À ajouter.

## Répartition des tâches

À compléter par le binôme.
