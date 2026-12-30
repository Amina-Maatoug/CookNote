const QR_PATTERN = /^cooknote:\/\/recipe\/([A-Za-z0-9-]+)$/;

export function recipeQrValue(recipeId: string): string {
  return `cooknote://recipe/${recipeId}`;
}

export function parseRecipeQr(value: string): string | null {
  const match = QR_PATTERN.exec(value.trim());
  return match?.[1] ?? null;
}
