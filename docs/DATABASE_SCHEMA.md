# SMARTDINE Database Schema Reference

This document provides a comprehensive reference for the Cloud Firestore collections, documents, field specifications, and indexing rules used across the SMARTDINE customer ordering platform.

## 1. Collections

### `menuItems`
Stores all dishes and beverage items offered by the restaurant.
- **Read Access**: Public (all diners).
- **Write Access**: Admin only (`request.auth.token.admin == true`).

| Field | Type | Description |
|---|---|---|
| `name` | string | Item name displayed to the customer |
| `description` | string | Detailed description of the dish |
| `price` | number | Price in local currency (INR) |
| `category` | string | Category identifier (e.g., `starters`, `main-course`) |
| `image` | string | URL pointing to the item photo |
| `available` | boolean | Live availability status (toggled by kitchen/admin) |
| `popular` | boolean (optional) | Highlights the item in recommended/popular section |
| `veg` | boolean (optional) | Indicates vegetarian status |

### `categories`
Organizes menu items into distinct sections.
- **Read Access**: Public.
- **Write Access**: Admin only.

| Field | Type | Description |
|---|---|---|
| `name` | string | Category display title |
| `order` | number | Sort priority for category display tabs |

### `orders`
Created by the `placeCustomerOrder` Cloud Function upon order submission.
- **Read Access**: Admin or matching customer (`customerSessionId == request.auth.uid`).
- **Write Access**: Callable function (admin SDK) creates; Admin updates/deletes.

| Field | Type | Description |
|---|---|---|
| `tableId` | string | Table identifier from QR URL (e.g., `T07`) |
| `tableNumber` | string | Customer-friendly formatted table number (e.g., `07`) |
| `customerSessionId` | string | Firebase Anonymous Auth UID of the ordering customer |
| `status` | string | Order lifecycle stage (`pending`, `accepted`, `preparing`, `served`, `completed`, `cancelled`) |
| `items` | array[object] | Array of ordered items (`id`, `name`, `price`, `quantity`, `note`) |
| `subtotal` | number | Calculated sum before taxes |
| `tax` | number | Applicable sales tax (5%) |
| `total` | number | Final payable amount |
| `createdAt` | timestamp | Server timestamp when the order was placed |
| `updatedAt` | timestamp | Server timestamp when the order was last modified |

### `waiterRequests`
Stores assistance requests dispatched from customer tables.
- **Read Access**: Admin only.
- **Write Access**: Callable function creates; Admin updates/deletes.

| Field | Type | Description |
|---|---|---|
| `tableId` | string | Target table identifier |
| `tableNumber` | string | Formatted table number |
| `customerSessionId` | string | Requesting customer session UID |
| `status` | string | Request status (`pending`, `acknowledged`, `resolved`) |
| `createdAt` | timestamp | Server timestamp when the request was initiated |

### `tables`
Maintains restaurant table assignments and validity.
- **Read Access**: Admin only.
- **Write Access**: Admin only.

| Field | Type | Description |
|---|---|---|
| `tableNumber` | string | Physical table number |
| `capacity` | number | Seating capacity |
| `active` | boolean | Availability flag |

## 2. Composite Indexes

The application utilizes Firestore composite indexes defined in `firestore.indexes.json`:
- `orders` collection indexed by `customerSessionId` (ASC) and `createdAt` (DESC) for ordering history queries.
- `menuItems` collection indexed by `category` (ASC) and `popular` (DESC) for fast categorized menu filtering.
