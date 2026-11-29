import { initializeApp } from 'firebase-admin/app'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { HttpsError, onCall } from 'firebase-functions/v2/https'

initializeApp()
const db = getFirestore()

export const placeCustomerOrder = onCall(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'A guest session is required.')
  const tableId = typeof request.data?.tableId === 'string' ? request.data.tableId.trim() : ''
  const requested = request.data?.items
  if (!tableId || tableId.length > 40 || !Array.isArray(requested) || requested.length < 1 || requested.length > 30) {
    throw new HttpsError('invalid-argument', 'The table or order items are invalid.')
  }

  const items: { id: string; name: string; price: number; quantity: number; note?: string }[] = []
  for (const row of requested) {
    const id = typeof row?.id === 'string' ? row.id : ''
    const quantity = Number(row?.quantity)
    const note = typeof row?.note === 'string' ? row.note.trim().slice(0, 120) : ''
    if (!id || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) throw new HttpsError('invalid-argument', 'An order item is invalid.')
    const itemDoc = await db.collection('menuItems').doc(id).get()
    const menuItem = itemDoc.data()
    if (!itemDoc.exists || menuItem?.available !== true || typeof menuItem.price !== 'number' || !Number.isFinite(menuItem.price) || menuItem.price < 0 || typeof menuItem.name !== 'string') {
      throw new HttpsError('failed-precondition', 'A menu item is unavailable.')
    }
    items.push({ id, name: menuItem.name, price: menuItem.price, quantity, ...(note ? { note } : {}) })
  }
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const tax = Math.round(subtotal * 0.05)
  const orderRef = db.collection('orders').doc()
  const tableNumber = tableId.replace(/^T/i, '').padStart(2, '0')
  await orderRef.create({ tableId, tableNumber, items, subtotal, tax, total: subtotal + tax, status: 'pending', customerSessionId: request.auth.uid, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() })
  return { orderId: orderRef.id }
})

export const requestRestaurantWaiter = onCall(async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'A guest session is required.')
  const tableId = typeof request.data?.tableId === 'string' ? request.data.tableId.trim() : ''
  if (!tableId || tableId.length > 40 || !/^[A-Za-z0-9_-]+$/.test(tableId)) {
    throw new HttpsError('invalid-argument', 'The table is invalid.')
  }
  const table = await db.collection('tables').doc(tableId).get()
  if (!table.exists) throw new HttpsError('failed-precondition', 'This table is not available.')
  const tableNumber = tableId.replace(/^T/i, '').padStart(2, '0')
  const requestRef = await db.collection('waiterRequests').add({ tableId, tableNumber, status: 'pending', createdAt: FieldValue.serverTimestamp(), customerSessionId: request.auth.uid })
  return { requestId: requestRef.id }
})
