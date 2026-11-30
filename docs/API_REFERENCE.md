# SMARTDINE Cloud Functions API Reference

This document outlines the callable backend Cloud Functions provided in `functions/src/index.ts`, detailing input validation, authorization requirements, processing logic, and response schemas.

## 1. Authentication Prerequisite

All callable functions require an authenticated Firebase user session (including Anonymous Authentication). Calls without `request.auth` fail immediately with:
- **Error Code**: `unauthenticated`
- **Message**: `"A guest session is required."`

---

## 2. Functions

### `placeCustomerOrder`
Validates customer order requests, fetches live pricing from Firestore, calculates subtotal and taxes, and generates a new pending order record.

#### Request Data
```typescript
{
  tableId: string;    // Table identifier (1-40 chars, e.g. "T07")
  items: Array<{
    id: string;       // Document ID in menuItems collection
    quantity: number; // Integer between 1 and 20
    note?: string;    // Optional special instructions (max 120 chars)
  }>;                 // Must contain 1 to 30 items
}
```

#### Validation & Processing Rules
1. Verifies `request.auth` exists.
2. Checks that `tableId` is non-empty and does not exceed 40 characters.
3. Ensures `items` is an array of 1 to 30 valid entries.
4. For each requested item:
   - Fetches the item document from `menuItems/{id}`.
   - Verifies the document exists, `available === true`, and price is a finite non-negative number.
   - Throws `failed-precondition` if any item is unavailable.
5. Computes `subtotal` from server-side prices and calculates 5% tax (`Math.round(subtotal * 0.05)`).
6. Creates a new document in `orders` with status `'pending'` and binds `customerSessionId`.

#### Success Response
```typescript
{
  orderId: string; // The generated Firestore document ID for the created order
}
```

#### Errors
- `invalid-argument`: If `tableId` or item parameters are missing, malformed, or out of bounds.
- `failed-precondition`: If a requested dish is marked unavailable or missing in Firestore.

---

### `requestRestaurantWaiter`
Allows a diner to summon table assistance or service.

#### Request Data
```typescript
{
  tableId: string; // Table identifier (1-40 alphanumeric, underscore, or hyphen characters)
}
```

#### Validation & Processing Rules
1. Verifies `request.auth` exists.
2. Validates `tableId` format against regex `/^[A-Za-z0-9_-]+$/`.
3. Verifies that the table document exists in `tables/{tableId}`.
4. Adds a new document to `waiterRequests` with status `'pending'` and server timestamp.

#### Success Response
```typescript
{
  requestId: string; // The generated Firestore document ID for the waiter request
}
```

#### Errors
- `invalid-argument`: If `tableId` is invalid or contains prohibited characters.
- `failed-precondition`: If the specified table is not found in the `tables` collection.
