const WOMENS_CLOTHING_KINDS = new Set(['kurti', 'saree', 'dress', 'top', 'tshirt', 'shirt', 'jeans', 'kurta', 'lehenga']);

/** Stable per product: most women's clothing gets the trust mark, with a few others. */
export function showsTrustedBadge(product) {
  const productNumber = Number.parseInt(product.id.replace(/\D/g, ''), 10) || 0;
  const stableRandom = (productNumber * 37 + 11) % 100;
  return isWomensClothingProduct(product) ? stableRandom < 85 : stableRandom < 12;
}

export function isWomensClothingProduct(product) {
  return product.category?.startsWith('women-') && WOMENS_CLOTHING_KINDS.has(product.kind);
}
