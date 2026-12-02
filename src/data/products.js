import seeds from './productSeeds.json';
import { categoryById } from './categories';

/** Size charts by product kind. Kinds not listed are "one size". */
const SIZE_SETS = {
  apparel: ['S', 'M', 'L', 'XL', 'XXL'],
  kids: ['1-2Y', '2-3Y', '3-4Y', '4-5Y', '5-6Y'],
  footwear: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9'],
  free: ['Free Size'],
};

const APPAREL_KINDS = new Set(['kurti', 'dress', 'top', 'tshirt', 'shirt', 'kurta', 'jeans', 'lehenga']);
const FOOTWEAR_KINDS = new Set(['sneaker', 'heels', 'slipper']);

function sizesFor(seed) {
  if (seed.category === 'kids') return SIZE_SETS.kids;
  if (APPAREL_KINDS.has(seed.kind)) return SIZE_SETS.apparel;
  if (FOOTWEAR_KINDS.has(seed.kind)) return SIZE_SETS.footwear;
  if (seed.kind === 'saree') return SIZE_SETS.free;
  return [];
}

function describe(seed, categoryName) {
  return `${seed.title} in ${seed.colorName.toLowerCase()} — crafted from ${seed.material.toLowerCase()} for everyday comfort and durability. A ${categoryName.toLowerCase()} favourite chosen by thousands of happy customers, now at the lowest price with free delivery and easy 7-day returns.`;
}

/** Deterministic pseudo-random number so data stays stable across reloads. */
const seeded = (n) => {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

const THREE_OUTFIT_EXTRA_IDS = new Set([
  'p063', 'p064', 'p065', 'p066', 'p067', 'p068', 'p069', 'p070', 'p071', 'p072',
  'p074', 'p075', 'p076', 'p077', 'p078', 'p079', 'p080',
  'p084', 'p085', 'p088', 'p089',
  'p096', 'p097', 'p098', 'p099', 'p102', 'p103', 'p104', 'p105', 'p106',
]);

const activeSeeds = seeds.filter((seed) => {
  const seedNumber = Number.parseInt(seed.id.slice(1), 10);
  const isOriginalThreeOutfitSet = seed.category === 'women-ethnic' && seedNumber >= 201 && seedNumber <= 224;
  return isOriginalThreeOutfitSet || (seed.category === 'women-ethnic' && THREE_OUTFIT_EXTRA_IDS.has(seed.id));
});

export const products = activeSeeds.map((seed, index) => {
  const category = categoryById[seed.category];
  const isWomenEthnic = seed.category === 'women-ethnic';
  const isWomenWestern = seed.category === 'women-western';
  const isMen = seed.category === 'men';
  const ethnicPrice = isWomenEthnic ? (index % 2 === 0 ? 149 : 199) : seed.price;
  const price = isWomenEthnic ? ethnicPrice : isWomenWestern || isMen ? 149 : seed.price;
  const originalPrice = isWomenEthnic ? (ethnicPrice === 149 ? 999 : 1099) : seed.mrp;
  const discount = Math.round(((originalPrice - price) / originalPrice) * 100);
  const seedNumber = Number.parseInt(seed.id.slice(1), 10);
  // The original seed file reused p201-p221 for Western products and ethnic products.
  // Keep the ethnic IDs stable and give the Western entries unique runtime IDs.
  const productId = seed.category === 'women-western' && seedNumber >= 201 && seedNumber <= 221
    ? `p${1000 + seedNumber}`
    : seed.id;
  const imageExt = seed.category === 'women-ethnic'
      ? 'jpg'
      : seed.category === 'women-western'
        ? 'png'
        : seed.category === 'footwear'
          ? 'png'
          : seed.category === 'kids'
            ? 'png'
        : seed.category === 'men' && seedNumber >= 600 && seedNumber <= 635
          ? 'png'
          : seed.imageExt ?? 'svg';
  return {
    id: productId,
    title: seed.title,
    category: seed.category,
    categoryName: category.name,
    kind: seed.kind,
    price,
    originalPrice,
    discount,
    rating: seed.rating,
    reviews: seed.reviews,
    badge: seed.badge ?? null,
    color: seed.colorName,
    material: seed.material,
    image: `/assets/products/${productId}-1.${imageExt}`,
    // Use the same numbered images as the product card. The old detail assets
    // were generated from a different catalogue and showed unrelated outfits.
    images: [1, 2, 3].map((v) => `/assets/products/${productId}-${v}.${imageExt}`),
    sizes: sizesFor(seed),
    freeDelivery: seed.freeDelivery ?? (isWomenEthnic || isWomenWestern || isMen || seed.price >= 299 || index % 3 !== 0),
    offerText: seed.offerText ?? null,
    deliveryDays: 3 + Math.floor(seeded(index) * 4),
    shortDescription: `${seed.colorName} · ${seed.material}`,
    description: describe(seed, category.name),
    specs: [
      { label: 'Material', value: seed.material },
      { label: 'Colour', value: seed.colorName },
      { label: 'Category', value: category.name },
      { label: 'Net Quantity', value: seed.title.match(/(Pack|Set) of (\d+)/)?.[2] ?? '1' },
      { label: 'Country of Origin', value: 'India' },
      { label: 'Sold By', value: `${category.name.split(' ')[0]} Hub Traders` },
    ],
  };
});

export const productById = Object.fromEntries(products.map((p) => [p.id, p]));

export const productsByCategory = (categoryId) => products.filter((p) => p.category === categoryId);
