import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  Animated,
  Easing,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { PressableScale } from '@/components/atoms/PressableScale';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { SearchBar } from '@/components/molecules/SearchBar';
import { FeedbackState } from '@/components/organisms/FeedbackState';
import { AppLayout } from '@/components/templates/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { DiscoverStackParamList } from '@/navigation/types';
import { useFavoritesStore } from '@/store/useFavoritesStore';
import { useRecipesStore } from '@/store/useRecipesStore';
import { NO_IDS } from '@/store/selectors';
import { useTheme } from '@/theme/ThemeContext';
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type Recipe,
} from '@/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'Discover'>;

const CATEGORY_ICONS: Record<Category, string> = {
  entree: '🥗',
  plat: '🍲',
  dessert: '🍰',
  encas: '🥪',
  'petit-dejeuner': '🥐',
};

const DURATIONS = [15, 30, 45, 60] as const;
type FilterValue = Difficulty | number | null;
type FilterOption<Value extends FilterValue> = {
  value: Value;
  label: string;
};

const DIFFICULTY_OPTIONS: FilterOption<Difficulty | null>[] = [
  { value: null, label: 'Toutes' },
  ...DIFFICULTIES.map(value => ({
    value,
    label: DIFFICULTY_LABELS[value],
  })),
];
const DURATION_OPTIONS: FilterOption<number | null>[] = [
  { value: null, label: 'Durée libre' },
  ...DURATIONS.map(minutes => ({
    value: minutes,
    label: `≤ ${minutes} min`,
  })),
];

export function DiscoverScreen({ navigation }: Props) {
  const user = useCurrentUser();
  const { colors, spacing } = useTheme();
  const favoriteIds = useFavoritesStore(state =>
    user ? state.idsByUser[user.id] ?? NO_IDS : NO_IDS,
  );
  const toggleFavorite = useFavoritesStore(state => state.toggle);
  const {
    catalogStatus,
    catalogError,
    recipeOfTheDay,
    searchResults,
    searchStatus,
    searchError,
    loadCatalog,
    drawRandom,
    search,
  } = useRecipesStore(
    useShallow(state => ({
      catalogStatus: state.catalogStatus,
      catalogError: state.catalogError,
      recipeOfTheDay: state.recipeOfTheDay,
      searchResults: state.searchResults,
      searchStatus: state.searchStatus,
      searchError: state.searchError,
      loadCatalog: state.loadCatalog,
      drawRandom: state.drawRandom,
      search: state.search,
    })),
  );
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [maxDuration, setMaxDuration] = useState<number | null>(null);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const activeFilterCount =
    Number(difficulty != null) + Number(maxDuration != null);
  const debounced = useDebouncedValue(query, 400);
  const filtering =
    debounced.trim().length > 0 || difficulty != null || maxDuration != null;
  const data: ReadonlyArray<Category | Recipe> = filtering
    ? searchResults
    : CATEGORIES;

  useEffect(() => {
    if (catalogStatus === 'idle') {
      void loadCatalog();
    }
  }, [catalogStatus, loadCatalog]);

  const retrySearch = useCallback(() => {
    void search(debounced, { difficulty, maxDuration });
  }, [search, debounced, difficulty, maxDuration]);

  useEffect(() => {
    if (filtering) {
      retrySearch();
    }
  }, [filtering, retrySearch]);

  if (catalogStatus === 'loading' || catalogStatus === 'idle') {
    return (
      <AppLayout title="Découvrir" showProfile showBack={false}>
        <FeedbackState mode="loading" message="Chargement du catalogue…" />
      </AppLayout>
    );
  }

  if (catalogStatus === 'error') {
    return (
      <AppLayout title="Découvrir" showProfile showBack={false}>
        <FeedbackState
          mode="error"
          message={catalogError ?? 'Impossible de charger le catalogue.'}
          onRetry={() => {
            void loadCatalog();
          }}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Découvrir" showProfile showBack={false}>
      <View
        style={{
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.md,
          gap: spacing.sm,
        }}
      >
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <SearchBar value={query} onChangeText={setQuery} />
          </View>
          <FilterButton
            count={activeFilterCount}
            onPress={() => setFiltersVisible(true)}
          />
        </View>
        {activeFilterCount > 0 ? (
          <View
            style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}
          >
            {difficulty != null ? (
              <ActiveFilter
                label={DIFFICULTY_LABELS[difficulty]}
                onRemove={() => setDifficulty(null)}
              />
            ) : null}
            {maxDuration != null ? (
              <ActiveFilter
                label={`≤ ${maxDuration} min`}
                onRemove={() => setMaxDuration(null)}
              />
            ) : null}
          </View>
        ) : null}
      </View>
      <View
        style={{
          flex: 1,
          marginTop: spacing.md,
          marginHorizontal: spacing.lg,
          overflow: 'hidden',
        }}
      >
        <FlatList
          data={data}
          key={filtering ? 'results' : 'categories'}
          numColumns={filtering ? 1 : 2}
          keyboardShouldPersistTaps="handled"
          keyExtractor={item => (typeof item === 'string' ? item : item.id)}
          contentContainerStyle={{
            paddingBottom: spacing.lg,
            flexGrow: 1,
            gap: spacing.md,
          }}
          columnWrapperStyle={filtering ? undefined : { gap: spacing.md }}
          ListHeaderComponent={
            <View style={{ gap: spacing.md, marginBottom: spacing.md }}>
              {!filtering && recipeOfTheDay ? (
                <View style={{ gap: spacing.sm }}>
                  <AppText variant="subtitle">Recette du jour</AppText>
                  <RecipeCard
                    recipe={recipeOfTheDay}
                    onPress={() =>
                      navigation.navigate('RecipeDetail', {
                        recipeId: recipeOfTheDay.id,
                      })
                    }
                  />
                  <AppButton
                    label="Tirer une autre recette"
                    variant="secondary"
                    onPress={() => {
                      void drawRandom();
                    }}
                  />
                  {catalogError ? (
                    <>
                      <AppText style={{ color: colors.danger }}>
                        {catalogError}
                      </AppText>
                      <AppButton
                        label="Réessayer"
                        onPress={() => {
                          void drawRandom();
                        }}
                      />
                    </>
                  ) : null}
                </View>
              ) : null}
              {filtering && searchStatus === 'loading' ? (
                <AppText muted>Recherche…</AppText>
              ) : null}
              {filtering && searchStatus === 'error' ? (
                <View style={{ gap: spacing.sm }}>
                  <AppText style={{ color: colors.danger }}>
                    {searchError ?? 'La recherche a échoué.'}
                  </AppText>
                  <AppButton label="Réessayer" onPress={retrySearch} />
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            filtering &&
            searchStatus !== 'loading' &&
            searchStatus !== 'error' ? (
              <FeedbackState
                mode="empty"
                message="Aucune recette ne correspond."
              />
            ) : undefined
          }
          renderItem={({ item }) => {
            if (typeof item === 'string') {
              const category = item;
              return (
                <PressableScale
                  onPress={() => navigation.navigate('Category', { category })}
                  style={{ flex: 1 }}
                  contentStyle={{
                    minHeight: 112,
                    borderRadius: 24,
                    backgroundColor: colors.tint,
                    justifyContent: 'space-between',
                    padding: spacing.lg,
                  }}
                >
                  <AppText variant="title">{CATEGORY_ICONS[category]}</AppText>
                  <AppText style={{ fontWeight: '700' }}>
                    {CATEGORY_LABELS[category]}
                  </AppText>
                </PressableScale>
              );
            }
            return (
              <RecipeCard
                recipe={item}
                onPress={() =>
                  navigation.navigate('RecipeDetail', { recipeId: item.id })
                }
                isFavorite={favoriteIds.includes(item.id)}
                onToggleFavorite={
                  user ? () => toggleFavorite(user.id, item.id) : undefined
                }
              />
            );
          }}
        />
      </View>
      <FilterSheet
        visible={filtersVisible}
        onClose={() => setFiltersVisible(false)}
        onReset={() => {
          setDifficulty(null);
          setMaxDuration(null);
        }}
      >
        <FilterGroup<Difficulty | null>
          label="Difficulté"
          value={difficulty}
          options={DIFFICULTY_OPTIONS}
          onChange={setDifficulty}
        />
        <FilterGroup<number | null>
          label="Durée"
          value={maxDuration}
          options={DURATION_OPTIONS}
          onChange={setMaxDuration}
        />
      </FilterSheet>
    </AppLayout>
  );
}

function FilterButton({
  count,
  onPress,
}: {
  count: number;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const active = count > 0;
  const tone = active ? colors.primary : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={active ? `Filtres, ${count} actifs` : 'Filtres'}
      onPress={onPress}
      style={{
        width: 52,
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        borderRadius: 14,
        backgroundColor: active ? colors.tint : colors.surface,
        borderWidth: 1,
        borderColor: active ? colors.primary : colors.border,
      }}
    >
      {[18, 12, 6].map(width => (
        <View
          key={width}
          style={{ width, height: 2, borderRadius: 1, backgroundColor: tone }}
        />
      ))}
    </Pressable>
  );
}

function ActiveFilter({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  const { colors, spacing } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Retirer le filtre ${label}`}
      hitSlop={8}
      onPress={onRemove}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: 999,
        backgroundColor: colors.tint,
      }}
    >
      <AppText
        variant="caption"
        style={{ fontWeight: '700', color: colors.primary }}
      >
        {label}
      </AppText>
      <AppText variant="caption" style={{ color: colors.primary }}>
        ✕
      </AppText>
    </Pressable>
  );
}

function FilterSheet({
  visible,
  onClose,
  onReset,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  onReset: () => void;
  children: ReactNode;
}) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // Keeps the modal on screen until the closing animation has finished.
  const [mounted, setMounted] = useState(visible);
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!mounted) {
      if (visible) {
        setMounted(true);
      }
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: visible ? 280 : 220,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) {
        setMounted(false);
      }
    });
    return () => animation.stop();
  }, [visible, mounted, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [height, 0],
  });

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: colors.overlay, opacity: progress },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fermer les filtres"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          style={{
            transform: [{ translateY }],
            padding: spacing.lg,
            paddingBottom: spacing.lg + insets.bottom,
            gap: spacing.lg,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            backgroundColor: colors.surface,
          }}
        >
          <View
            style={{
              width: 40,
              height: 4,
              borderRadius: 2,
              alignSelf: 'center',
              backgroundColor: colors.border,
            }}
          />
          <AppText variant="subtitle">Filtres</AppText>
          {children}
          <View style={{ gap: spacing.sm }}>
            <AppButton label="Voir les résultats" onPress={onClose} />
            <AppButton
              label="Réinitialiser"
              variant="secondary"
              onPress={onReset}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

function FilterGroup<Value extends FilterValue>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: Value;
  options: FilterOption<Value>[];
  onChange: (value: Value) => void;
}) {
  const { colors, spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {options.map(option => {
          const active = value === option.value;
          return (
            <Pressable
              key={option.label}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(option.value)}
              style={{
                minHeight: 44,
                justifyContent: 'center',
                paddingHorizontal: spacing.md,
                borderRadius: 999,
                backgroundColor: active ? colors.tint : 'transparent',
                borderWidth: 1,
                borderColor: active ? colors.primary : colors.border,
              }}
            >
              <AppText
                style={{
                  fontWeight: active ? '700' : '400',
                  color: active ? colors.primary : colors.text,
                }}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}