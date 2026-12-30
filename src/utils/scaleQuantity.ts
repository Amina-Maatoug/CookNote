export function scaleQuantity(
  quantity: number,
  baseServings: number,
  targetServings: number,
): number {
  if (baseServings <= 0 || targetServings <= 0) {
    return quantity;
  }
  const scaled = (quantity * targetServings) / baseServings;
  return Math.round(scaled * 100) / 100;
}

export function formatQuantity(value: number): string {
  if (Number.isInteger(value)) {
    return String(value);
  }
  return value.toFixed(2).replace(/\.?0+$/, '');
}
