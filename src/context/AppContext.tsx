import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CartItem, MenuItem, Order } from '../types'
import { createOrder, listenMenu, listenOrders } from '../services/firestore'
import { firebaseConfigured } from '../firebase/config'
import { makeSessionId } from '../utils/format'
import { ensureAnonymousAuth } from '../firebase/config'

type ContextValue = { tableId: string; sessionId: string; menu: MenuItem[]; menuLoading: boolean; ordersError: boolean; offline: boolean; firebaseReady: boolean; cart: CartItem[]; orders: Order[]; cartCount: number; subtotal: number; addToCart: (item: MenuItem, note?: string) => void; changeQty: (id: string, delta: number, note?: string) => void; clearCart: () => void; placeOrder: () => Promise<string> }
const Context = createContext<ContextValue | null>(null)
const demoMenu: MenuItem[] = [
  { id:'paneer-tikka', name:'Paneer Tikka', description:'Smoky tandoor-grilled cottage cheese, marinated in house spices.', price:229, category:'Starters', image:'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=85', available:true, popular:true, veg:true },
  { id:'margherita-pizza', name:'Margherita Pizza', description:'San Marzano tomato, creamy mozzarella, fresh basil.', price:249, category:'Pizza', image:'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85', available:true, popular:true, veg:true },
  { id:'chicken-biryani', name:'Chicken Biryani', description:'Fragrant dum-cooked basmati rice with tender chicken and saffron.', price:299, category:'Biryani', image:'https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=85', available:true, popular:true, veg:false },
  { id:'veg-burger', name:'Veg Burger', description:'Crispy garden patty, ripe tomato, lettuce and our house sauce.', price:179, category:'Burgers', image:'https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=900&q=85', available:true, veg:true },
  { id:'masala-dosa', name:'Masala Dosa', description:'Golden crisp dosa with spiced potato, sambar and coconut chutney.', price:129, category:'Main Course', image:'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=85', available:true, veg:true },
  { id:'cold-coffee', name:'Cold Coffee', description:'Slow-brewed coffee blended with milk and a touch of vanilla.', price:99, category:'Beverages', image:'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85', available:true, veg:true },
  { id:'gulab-jamun', name:'Gulab Jamun', description:'Warm, soft khoya dumplings soaked in cardamom rose syrup.', price:89, category:'Desserts', image:'https://images.unsplash.com/photo-1666190092159-73f3a1127aa8?auto=format&fit=crop&w=900&q=85', available:true, veg:true },
]
export function AppProvider({ children }: { children: ReactNode }) {
  const params = new URLSearchParams(window.location.search)
  const [tableId, setTableId] = useState(() => params.get('table') || sessionStorage.getItem('smartdine-table') || '')
  const [sessionId, setSessionId] = useState(makeSessionId)
  const [menu, setMenu] = useState<MenuItem[]>(firebaseConfigured ? [] : demoMenu), [menuLoading, setMenuLoading] = useState(true), [offline, setOffline] = useState(!navigator.onLine)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = sessionStorage.getItem('smartdine-cart')
      const parsed: unknown = saved ? JSON.parse(saved) : []
      return Array.isArray(parsed) ? parsed as CartItem[] : []
    } catch {
      return []
    }
  }), [orders, setOrders] = useState<Order[]>([])
  const [ordersError, setOrdersError] = useState(false)
  useEffect(() => { try { sessionStorage.setItem('smartdine-cart', JSON.stringify(cart)) } catch {} }, [cart])
  useEffect(() => { if (params.get('table')) { sessionStorage.setItem('smartdine-table', params.get('table')!); setTableId(params.get('table')!) } }, [])
  useEffect(() => { const up = () => setOffline(false), down = () => setOffline(true); window.addEventListener('online', up); window.addEventListener('offline', down); return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) } }, [])
  useEffect(() => listenMenu((items) => { setMenu(items); setMenuLoading(false) }, () => setMenuLoading(false)), [])
  useEffect(() => listenOrders(sessionId, (value) => { setOrders(value); setOrdersError(false) }, () => setOrdersError(true)), [sessionId])
  useEffect(() => { if (firebaseConfigured) void ensureAnonymousAuth().then((uid) => { if (uid) setSessionId(uid) }).catch(() => {}) }, [])
  const addToCart = (item: MenuItem, note?: string) => setCart((old) => { const found = old.find((x) => x.item.id === item.id && x.note === note); return found ? old.map((x) => x === found ? { ...x, quantity: x.quantity + 1 } : x) : [...old, { item, quantity: 1, note }] })
  const changeQty = (id: string, delta: number, note?: string) => setCart((old) => old.map((x) => x.item.id === id && x.note === note ? { ...x, quantity: x.quantity + delta } : x).filter((x) => x.quantity > 0))
  const clearCart = () => setCart([])
  const subtotal = cart.reduce((sum, x) => sum + x.item.price * x.quantity, 0), cartCount = cart.reduce((sum, x) => sum + x.quantity, 0)
  const placeOrder = async () => { if (!tableId) throw new Error('Scan your table QR code to order.'); const tax = Math.round(subtotal * .05); const ref = await createOrder({ tableId, tableNumber: tableId.replace(/^T/i, '').padStart(2, '0'), customerSessionId: sessionId, items: cart.map(({ item, quantity, note }) => ({ id: item.id, name: item.name, price: item.price, quantity, note })), subtotal, tax, total: subtotal + tax, status: 'pending' }); clearCart(); return ref.id }
  const value = useMemo(() => ({ tableId, sessionId, menu, menuLoading, ordersError, offline, firebaseReady: firebaseConfigured, cart, orders, cartCount, subtotal, addToCart, changeQty, clearCart, placeOrder }), [tableId,sessionId,menu,menuLoading,ordersError,offline,cart,orders,cartCount,subtotal])
  return <Context.Provider value={value}>{children}</Context.Provider>
}
export function useApp() { const value = useContext(Context); if (!value) throw new Error('useApp must be used inside AppProvider'); return value }
