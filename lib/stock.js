export const DEFAULT_LOW_STOCK_THRESHOLD = 10;

export function parseStockInput(value, fallback = 0) {
  if (value === undefined || value === null || value === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function productQuantity(product) {
  const value = Number(product?.quantity);
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function lowStockThreshold(product) {
  const value = Number(product?.lowStockThreshold);
  return Number.isFinite(value) && value >= 0
    ? value
    : DEFAULT_LOW_STOCK_THRESHOLD;
}

export function isLowStock(product) {
  return productQuantity(product) <= lowStockThreshold(product);
}

export function isOutOfStock(product) {
  return productQuantity(product) <= 0;
}
