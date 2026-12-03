# SmartDine Customer Web

Mobile-first QR ordering customer app built with React, TypeScript, Vite, Tailwind CSS, React Router, Firebase Authentication and Firestore. It is a separate customer-only app; there is no admin dashboard here.

## Run locally

1. Copy `.env.example` to `.env.local` and fill in the web app settings from the Firebase project shared with the Admin Web.
2. Enable **Anonymous** sign-in in Firebase Authentication. Customers do not create accounts or log in interactively; Firebase uses an anonymous UID to scope order reads.
3. Install dependencies and run `npm install` and `npm run dev`.
4. Deploy the Firestore rules and indexes with `firebase deploy --only firestore:rules,firestore:indexes`.
5. Deploy the trusted functions with `npm --prefix functions install`, then `firebase deploy --only functions:placeCustomerOrder,functions:requestRestaurantWaiter` from the project root. Cloud Functions deployment requires the Firebase project to use the Blaze plan.

For hosting, run `npm run build` and deploy Hosting with `firebase deploy --only hosting` (after selecting the shared Firebase project with the Firebase CLI).

## Menu data

Create documents in `menuItems` with fields `name`, `description`, `price` (number, INR), `category`, `image` (URL), `available` (boolean), and optional `popular` and `veg` booleans. The customer listens in real time, so availability changes appear without refreshing. Create category documents in `categories` if the shared Admin Web uses that collection. When Firebase is not configured locally, the app uses an in-memory sample menu for preview; it does not write orders in preview mode.

The QR URL accepts `?table=T07`. That value remains in the browser session as the table ID. The UI displays the customer-friendly table number (`07`) and carries both values into order records and waiter requests.

The cart is saved in session storage, so it survives page reloads in the same tab. It is cleared when the browser session ends or the tab's site data is cleared.

## Trust and access

`placeCustomerOrder` and `requestRestaurantWaiter` are callable Cloud Functions. Order placement reads current prices and availability from Firestore, calculates the bill, and creates a pending order using the authenticated anonymous UID. Waiter requests verify that the QR table exists before creating a pending request. Direct customer order or waiter-request writes, order status changes, and deletes are denied by `firestore.rules`. Customer clients can read the public menu. Admin browser access requires a Firebase Auth custom claim `admin: true`; only that claim can edit menu data, update order status, and read or manage waiter requests, settings, and tables. The separate Admin Web must provision and assign this trusted custom claim.

The shared Admin Web must use Firebase Authentication with trusted server-issued custom claims. Customer sessions cannot read restaurant settings or tables; the Admin Web can access them with the `admin: true` claim. Merge any additional Admin Web collections into this shared ruleset without weakening the customer order protections.
