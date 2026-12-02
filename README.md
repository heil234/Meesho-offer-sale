# Bazario — Demo Marketplace (frontend only)

A static, fully responsive ecommerce storefront built with **Vite + React (JavaScript) + Tailwind CSS + React Router + Zustand + Lucide icons**. There is no backend, no API, and no real payments. All data lives in `src/data/`, and cart, wishlist, recently viewed items and demo orders are saved to `localStorage`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
npm run assets   # regenerate the SVG artwork in public/assets from src/data/productSeeds.json
```

## Routes
`/` · `/products` · `/category/:category` · `/product/:id` · `/search?q=` · `/cart` · `/wishlist` · `/account` · `/orders`

Listing filters and sort are stored in the URL (`?cat=&price=&rating=&disc=&free=&sort=`), so you can share or refresh a filtered page and get the same results.

## Structure
- `src/components/`: small reusable UI pieces (Header, MobileHeader, SearchBar, CategoryNav, HeroBanner, ProductCard, ProductGrid, ProductGallery, PriceBlock, Rating, QuantitySelector, CartItem, Checkout, Footer, MobileBottomNav, …)
- `src/pages/`: one folder per route
- `src/data/`: products (60), categories, banners, orders, user and reviews
- `src/store/`: Zustand stores (cart, wishlist, preferences, toast)
- `src/index.css` and `tailwind.config.js`: the design tokens (colours as CSS variables) and the shared component classes

## Notes
- **Checkout is a demo.** You choose an address, then a payment method (COD, UPI, card, net banking or wallet) and fill in a mock form, then confirm. The order is saved locally and shows up under My Orders. Nothing is charged or sent anywhere.
- **Performance:** the Home page loads eagerly. Every other route is code-split and prefetched once the browser is idle, so moving between pages is instant. Images are local SVGs that load lazily, the hero image is preloaded and the web font doesn't block first paint.
- `package.json` swaps Rollup for `@rollup/wasm-node` through `overrides`. The build then works on machines where security policy blocks native `.node` binaries. It behaves the same everywhere else.
