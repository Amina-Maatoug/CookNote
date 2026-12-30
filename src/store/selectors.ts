import type { JournalEntry, Recipe, ShoppingItem } from '@/types';

/**
 * Listes vides partagées : un sélecteur Zustand doit renvoyer la même référence
 * tant que rien ne change. Un `[]` créé à chaque appel provoquerait une boucle
 * de rendus.
 */
export const NO_ITEMS: ShoppingItem[] = [];
export const NO_RECIPES: Recipe[] = [];
export const NO_ENTRIES: JournalEntry[] = [];
export const NO_IDS: string[] = [];
