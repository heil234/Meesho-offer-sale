/** Category catalogue — drives navigation, category pages and filters. */
export const categories = [
  {
    id: 'women-ethnic',
    name: 'Women Ethnic',
    image: '/assets/categories/women-ethnic.svg',
    groups: [
      { title: 'All Women Ethnic', links: ['Kurtis', 'Kurta Sets', 'Suits & Dress Material'] },
      { title: 'Sarees', links: ['Silk Sarees', 'Georgette Sarees', 'Cotton Sarees'] },
      { title: 'Dupattas', links: ['Dupatta Sets', 'Lehengas', 'Blouses'] },
    ],
  },
];

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));
