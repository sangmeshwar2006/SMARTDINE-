import type { CartItem, MenuItem } from '../types'

const isMenuItem = (value: unknown): value is MenuItem => {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<MenuItem>
  return typeof item.id === 'string'
    && typeof item.name === 'string'
    && typeof item.description === 'string'
    && typeof item.price === 'number'
    && Number.isFinite(item.price)
    && typeof item.category === 'string'
    && typeof item.image === 'string'
    && typeof item.available === 'boolean'
}

const isCartItem = (value: unknown): value is CartItem => {
  if (!value || typeof value !== 'object') return false
  const cartItem = value as Partial<CartItem>
  return isMenuItem(cartItem.item)
    && typeof cartItem.quantity === 'number'
    && Number.isInteger(cartItem.quantity)
    && cartItem.quantity > 0
    && (cartItem.note === undefined || typeof cartItem.note === 'string')
}

export function loadCart(): CartItem[] {
  try {
    const saved = sessionStorage.getItem('smartdine-cart')
    const parsed: unknown = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : []
  } catch {
    return []
  }
}

export function saveCart(cart: CartItem[]) {
  try {
    sessionStorage.setItem('smartdine-cart', JSON.stringify(cart))
  } catch {
    // Keep cart interactions available when browser storage is unavailable.
  }
}
