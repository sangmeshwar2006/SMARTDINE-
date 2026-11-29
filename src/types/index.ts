export type MenuItem = { id: string; name: string; description: string; price: number; category: string; image: string; available: boolean; popular?: boolean; veg?: boolean; options?: string[] }
export type CartItem = { item: MenuItem; quantity: number; note?: string }
export type OrderStatus = 'pending' | 'accepted' | 'preparing' | 'ready' | 'served' | 'cancelled'
export type Order = { id: string; tableId: string; tableNumber: string; items: { id: string; name: string; price: number; quantity: number; note?: string }[]; subtotal: number; tax: number; total: number; status: OrderStatus; customerSessionId: string; createdAt?: unknown; updatedAt?: unknown }
