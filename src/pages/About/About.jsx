import { useLayoutEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function About() {
  usePageMeta('App info', 'Learn about this illustrative Meesho shopping experience.');

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  return (
    <main className="container-app pt-6 pb-2 sm:pt-10 sm:pb-2">
      <article className="mx-auto max-w-3xl rounded-card border border-line bg-white p-5 sm:p-8">
        <h1 className="section-title mb-5">App information</h1>
        <div className="space-y-5 text-sm leading-7 text-ink-muted sm:text-base">
          <p>
            Experience of browsing a shopping storefront includes exploring products and moving through an illustrative purchase journey. The pages are arranged to help visitors discover items, compare basic product details, and try common shopping actions.
          </p>
          <p>
            The homepage brings product departments and illustrative collections together with promotional banners, featured categories, popular items, discounted products, recently viewed products, and recommendations. These sections are intended to make it easy to start browsing and move into a department or product collection.
          </p>
          <p>
            Visitors can explore departments such as women's and men's clothing, kids' products, footwear, electronics, home and kitchen, beauty, jewellery, bags, and accessories. Category pages present products from the selected department, with sorting and filters to narrow the displayed selection by options such as price, rating, and discount.
          </p>
          <p>
            Search helps visitors look for products using words such as a product name, category, or description. Matching catalog products appear in the results, where visitors can continue to a product page or adjust their search. Empty messages appear when a search or selected filters have no matching items.
          </p>
          <p>
            Product cards show product images, names, prices, discounts, ratings, and promotional labels. Opening a product gives visitors a closer look at its images and description, along with available choices such as size or quantity and an illustrative delivery estimate. Selecting a gallery image changes the main image, and visitors can choose product options before adding an item to the cart.
          </p>
          <p>
            The cart collects items selected during the visit and displays their quantities and estimated totals. Visitors can change quantities, remove products, return to shopping, or try an illustrative coupon. The displayed subtotal, discount, delivery charge, and total illustrate how a shopping cart can present price information.
          </p>
          <p>
            The wishlist lets visitors save products to review later. Saved items can be opened from the wishlist, removed, or moved to the cart. The coupon area displays illustrative vouchers and their conditions; entering a code demonstrates how an offer might be selected and reflected in a displayed total.
          </p>
          <p>
            Checkout is presented as a sequence of address, payment, and order-summary screens. Visitors can select or enter a delivery address, review the items and estimated charges, and explore the available payment interface. The summary brings the selected products, address, payment choice, and illustrative total together before showing an illustrative order confirmation.
          </p>
          <p>
            Product listings, images, descriptions, prices, discounts, ratings, reviews, coupons, delivery estimates, payment choices, account details, and order updates are illustrative content. They do not represent real inventory, offers, delivery commitments, or purchases.
          </p>
          <p>
            This environment neither conducts commercial transactions nor initiates, authenticates, clears, or settles payments. Transaction identifiers, order acknowledgements, delivery notifications, and cancellation, return, or refund statuses are purely representational and are not subject to external processing or verification. Users are strongly advised to refrain from divulging bona fide payment credentials, passwords, one-time authentication codes, or other sensitive personal or financial data.
          </p>
          <p>
            Saving the account profile sends its name, phone number, email, and gender to the configured spreadsheet. Checkout sends the entered payment reference, displayed total, and payment method to the transaction sheet. After staff verifies the payment and the visitor places the order, product details and the delivery address are sent to the product sheet. A submitted reference alone does not verify a payment or create a real purchase.
          </p>
          <p>
            The account area contains illustrative profile details, saved addresses, coupons, wishlist items, and order history. Order pages can show the selected products, an illustrative order reference, and status steps such as ordered, shipped, out for delivery, or delivered. These screens demonstrate how account and order information may be organized for a shopper.
          </p>
          <p>
            Other interface details, including recently viewed products, related product suggestions, banners, confirmation messages, empty states, and form feedback, are included to make the shopping journey easier to explore. The layouts are designed to adapt to both phone and larger screens, with controls and text arranged for different screen sizes.
          </p>
        </div>

        <p className="mt-4 text-center text-sm font-semibold text-primary">Enjoy Exploring</p>
      </article>
      <Link to="/" className="mx-auto mt-8 flex w-fit text-sm font-semibold text-primary hover:underline">
        Back to home
      </Link>
    </main>
  );
}
