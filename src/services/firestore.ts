import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { db, ensureAnonymousAuth, functions } from '../firebase/config'
import type { MenuItem, Order } from '../types'

export function listenMenu(onItems: (items: MenuItem[]) => void, onError: () => void) {
  if (!db) return () => {}
  return onSnapshot(collection(db, 'menuItems'), (snap) => onItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MenuItem, 'id'>) }))), onError)
}
export function listenOrders(sessionId: string, onOrders: (orders: Order[]) => void, onError: () => void) {
  if (!db) return () => {}
  const q = query(collection(db, 'orders'), where('customerSessionId', '==', sessionId), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => onOrders(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))), onError)
}
export async function createOrder(payload: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) {
  if (!functions) throw new Error('Firebase is not configured')
  const uid = await ensureAnonymousAuth()
  if (!uid) throw new Error('Guest session unavailable')
  const submit = httpsCallable(functions, 'placeCustomerOrder')
  const result = await submit({ tableId: payload.tableId, items: payload.items.map(({ id, quantity, note }) => ({ id, quantity, note })) })
  return { id: (result.data as { orderId: string }).orderId }
}
export async function createWaiterRequest(tableId: string, tableNumber: string) {
  if (!functions) throw new Error('Firebase is not configured')
  const uid = await ensureAnonymousAuth()
  if (!uid) throw new Error('Guest session unavailable')
  const submit = httpsCallable(functions, 'requestRestaurantWaiter')
  return submit({ tableId, tableNumber })
}
