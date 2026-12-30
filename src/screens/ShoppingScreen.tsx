import { useMemo } from 'react';
import { Alert, Pressable, SectionList, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { FeedbackState } from '@/components/organisms/FeedbackState';
import { AppLayout } from '@/components/templates/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useShoppingProgress } from '@/hooks/useShoppingProgress';
import { useShoppingStore } from '@/store/useShoppingStore';
import { useTheme } from '@/theme/ThemeContext';
import type { ShoppingItem } from '@/types';
import { formatQuantity } from '@/utils/scaleQuantity';

interface ShoppingSection {
  title: string;
  recipeId: string;
  data: ShoppingItem[];
}
import { NO_ITEMS } from '@/store/selectors';

export function ShoppingScreen() {
  const user = useCurrentUser();
  const { colors, spacing } = useTheme();
  const progress = useShoppingProgress();
  const { items, toggleItem, removeChecked, clear } = useShoppingStore(
    useShallow(state => ({
      items: user ? state.itemsByUser[user.id] ?? NO_ITEMS : NO_ITEMS,
      toggleItem: state.toggleItem,
      removeChecked: state.removeChecked,
      clear: state.clear,
    })),
  );
  const sections = useMemo(() => {
    const grouped = new Map<string, ShoppingSection>();
    for (const item of items) {
      const current = grouped.get(item.recipeId);
      if (current) {
        current.data.push(item);
      } else {
        grouped.set(item.recipeId, {
          title: item.recipeTitle,
          recipeId: item.recipeId,
          data: [item],
        });
      }
    }
    return [...grouped.values()];
  }, [items]);

  if (!user) {
    return null;
  }

  return (
    <AppLayout title="Courses" showProfile>
      <View style={{ padding: spacing.lg, gap: spacing.sm }}>
        <AppText variant="subtitle">
          {progress.bought} / {progress.total} articles achetés
        </AppText>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <View style={{ flex: 1 }}>
            <AppButton
              label="Supprimer cochés"
              variant="secondary"
              disabled={progress.bought === 0}
              onPress={() => removeChecked(user.id)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <AppButton
              label="Tout vider"
              variant="danger"
              disabled={progress.total === 0}
              onPress={() =>
                Alert.alert('Vider la liste', 'Supprimer tous les articles ?', [
                  { text: 'Annuler', style: 'cancel' },
                  {
                    text: 'Vider',
                    style: 'destructive',
                    onPress: () => clear(user.id),
                  },
                ])
              }
            />
          </View>
        </View>
      </View>
      {items.length === 0 ? (
        <FeedbackState mode="empty" message="La liste de courses est vide." />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={item => item.id}
          contentContainerStyle={{
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.xl,
          }}
          renderSectionHeader={({ section }) => (
            <AppText
              variant="subtitle"
              style={{ marginTop: spacing.md, marginBottom: spacing.sm }}
            >
              {section.title}
            </AppText>
          )}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.checked }}
              onPress={() => toggleItem(user.id, item.id)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                paddingVertical: spacing.md,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
              }}
            >
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  borderWidth: 2,
                  borderColor: colors.primary,
                  backgroundColor: item.checked
                    ? colors.primary
                    : 'transparent',
                }}
              />
              <AppText
                style={{
                  flex: 1,
                  textDecorationLine: item.checked ? 'line-through' : 'none',
                  color: item.checked ? colors.muted : colors.text,
                }}
              >
                {formatQuantity(item.quantity)} {item.unit} {item.name}
              </AppText>
            </Pressable>
          )}
        />
      )}
    </AppLayout>
  );
}
