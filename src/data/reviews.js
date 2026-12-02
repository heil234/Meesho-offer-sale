const NAMES = ['Ananya R.', 'Rahul K.', 'Sneha P.', 'Imran S.', 'Kavya M.', 'Arjun T.', 'Pooja D.', 'Vikram N.'];
const TEXTS = [
  [5, 'Excellent quality for the price. Exactly as shown in the pictures!'],
  [4, 'Good product, fits well. Delivery was quicker than expected.'],
  [5, 'Loved it! Ordered a second one for my sister.'],
  [3, 'Decent product. Colour is slightly different from the photos.'],
  [4, 'Value for money. Packaging was neat and secure.'],
  [5, 'Superb finish and very comfortable. Highly recommended.'],
];

/** Builds a stable set of demo reviews for a product. */
export function reviewsFor(product) {
  const offset = Number(product.id.slice(1));
  return Array.from({ length: 4 }, (_, i) => {
    const [stars, text] = TEXTS[(offset + i) % TEXTS.length];
    return {
      id: `${product.id}-r${i}`,
      name: NAMES[(offset + i * 3) % NAMES.length],
      stars,
      text,
      date: `${((offset + i * 5) % 26) + 1} Nov 2026`,
      helpful: ((offset * 7 + i * 13) % 90) + 4,
    };
  });
}

/** Approximate rating distribution (percentages) derived from the average rating. */
export function ratingBreakdown(rating) {
  const five = Math.round((rating - 3) * 38 + 10);
  const four = Math.round(30 - (rating - 4) * 10);
  const three = Math.round(14 - (rating - 4) * 8);
  const two = 5;
  const one = Math.max(100 - five - four - three - two, 2);
  return [
    { stars: 5, pct: five },
    { stars: 4, pct: four },
    { stars: 3, pct: three },
    { stars: 2, pct: two },
    { stars: 1, pct: one },
  ];
}
