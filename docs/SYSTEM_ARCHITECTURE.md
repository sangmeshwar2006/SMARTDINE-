# SMARTDINE System Architecture

This document describes the high-level architecture of the SMARTDINE Customer Ordering Web Application, outlining the interaction between the frontend client, Firebase Authentication, Cloud Firestore, and trusted Cloud Functions.

## 1. Overview

SMARTDINE is designed as a mobile-first QR ordering web application. Diners scan a table-specific QR code, browse live menu items, add dishes to their cart, and submit orders directly from their mobile browser without needing to register an interactive account.

```
       [ Customer Mobile Browser (Vite / React) ]
                      |              \
         (Reads Menu) |               \ (Calls Function)
                      v                v
            [ Cloud Firestore ]   [ Cloud Functions (v2) ]
                      ^                |
                      |                | (Admin SDK Writes)
                      +----------------+
```

## 2. Core Architectural Components

### Client-Side (React + Vite + Tailwind CSS)
- **Routing**: Handled by `react-router-dom` for navigation across Menu, Order Summary, Active Orders, and Waiter Assistance views.
- **State Management**: React Context (`AppContext`) manages active cart state, customer session UID, table context, and notifications.
- **Real-Time Data**: Firestore real-time listeners (`onSnapshot`) keep menu availability and order status synchronized instantly without manual page refreshes.

### Authentication Layer (Firebase Auth)
- **Anonymous Sign-In**: Diners authenticate anonymously behind the scenes. This provides each guest session with a unique `uid` to ensure secure scoping of their personal orders while avoiding registration hurdles.
- **Role-Based Admin Claims**: Administrative actions (modifying menu items, table status, and managing orders) require a Firebase Auth token with `admin: true` custom claims.

### Backend & Business Logic (Cloud Functions v2)
- **Isolated Validation**: Order totals and menu item availability are never trusted from the client.
- **Server-Side Pricing**: Cloud Functions (`placeCustomerOrder`) re-query current menu prices and availability directly from Firestore via Firebase Admin SDK before computing taxes and writing trusted order records.
- **Table Verification**: Waiter call requests (`requestRestaurantWaiter`) verify table existence before recording pending requests.

## 3. Security Boundary & Trust Model

1. **Read Access**:
   - `menuItems` and `categories`: Public read access for customers.
   - `orders`: A customer can only read order documents matching their `customerSessionId == request.auth.uid`.
   - `tables` & `restaurantSettings`: Protected; accessible only by administrators with `admin: true`.

2. **Write Access**:
   - Direct client writes to `orders` and `waiterRequests` are strictly prohibited (`allow create, update, delete: if false`).
   - All writes to order queues and waiter dispatch queues must pass through authenticated Cloud Functions.
