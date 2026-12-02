const DESKTOP_ART_POSITIONS = [
  { left: '50.22%', top: '12.93%', width: '21.78%', height: '78.3%' },
  { left: '63.67%', top: '6.62%', width: '22.66%', height: '82.59%' },
  { left: '78.27%', top: '21.01%', width: '19.85%', height: '70.49%' },
  { left: '75.44%', top: '64.75%', width: '10.23%', height: '37.17%' },
];

const MOBILE_ART_POSITIONS = [
  { left: '48.66%', top: '33.34%', width: '33.23%', height: '51.18%' },
  { left: '66.71%', top: '25.64%', width: '36.03%', height: '55.86%' },
  { left: '72.38%', top: '67.29%', width: '21.92%', height: '33.28%' },
];

const FESTIVE_TEXTILE_POSITIONS = {
  desktop: { left: '51.56%', top: '16.15%', width: '19.1%', height: '71.88%', transform: 'rotate(-6deg)' },
  mobile: { left: '50.76%', top: '35.52%', width: '29.03%', height: '46.82%', transform: 'rotate(-6deg)' },
};

function artLayers(id, viewport, positions) {
  return positions.map((position, index) => ({
    src: id === 'festive' && index === 0
      ? '/assets/banners/art/p003-2.svg'
      : `/assets/banners/art/hero-${id}-${viewport}-item-${index + 1}.svg`,
    position: id === 'festive' && index === 0 ? FESTIVE_TEXTILE_POSITIONS[viewport] : position,
  }));
}

export const heroBanners = [
  {
    id: 'festive',
    eyebrow: 'Special Offer',
    title: 'Bumper Offer',
    subtitle: 'Women Ethnic collection starting at just ₹149.',
    cta: 'Shop Now',
    to: '/category/women-ethnic',
    // Use a real Women Ethnic catalog photo instead of generated placeholder art.
    desktop: '/assets/products/p201-1.jpg',
    mobile: '/assets/products/p201-1.jpg',
    artDesktop: [],
    artMobile: [],
  },
];

export const promoTiles = [
  { id: 'beauty', title: 'Beauty Bestsellers', subtitle: 'Under ₹299', to: '/category/beauty-health', image: '/assets/banners/promo-beauty.svg', art: [
      { src: '/assets/banners/art/promos/promo-care-1.png', position: { left: '53%', top: '27%', width: '31%', height: '63%', transform: 'rotate(-4deg)' } },
      { src: '/assets/banners/art/promos/promo-care-2.png', position: { left: '70.5%', top: '15%', width: '29%', height: '62%', transform: 'rotate(4deg)' } },
    ] },
  {
    id: 'kids',
    title: 'Kids Wear',
    subtitle: 'Min. 60% Off',
    to: '/category/kids',
    image: '/assets/banners/promo-kids.svg',
    art: [
      { src: '/assets/banners/art/promos/promo-kid-1.png', position: { left: '54%', top: '27%', width: '31%', height: '63%', transform: 'rotate(-4deg)' } },
      { src: '/assets/banners/art/promos/promo-kid-2.png', position: { left: '70.5%', top: '15%', width: '29%', height: '62%', transform: 'rotate(4deg)' } },
    ],
  },
  {
    id: 'bags',
    title: 'Bags & Backpacks',
    subtitle: 'From ₹399',
    to: '/category/bags',
    image: '/assets/banners/promo-bags.svg',
    art: [
      { src: '/assets/banners/art/promos/promo-bag-1.png', position: { left: '54%', top: '28%', width: '31%', height: '61%', transform: 'rotate(-3deg)' } },
      { src: '/assets/banners/art/promos/promo-bag-2.png', position: { left: '70.5%', top: '18%', width: '29%', height: '60%', transform: 'rotate(4deg)' } },
    ],
  },
];
