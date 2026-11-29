import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Home, Search, ClipboardList, CircleHelp, ShoppingBag, ArrowLeft, Clock3, MapPin, Utensils } from './icons'
import { useApp } from '../context/AppContext'
import { tableLabel } from '../utils/format'

export function Header({ back = false }: { back?: boolean }) {
  const { tableId } = useApp(), navigate = useNavigate()
  return <header className="topbar"><div className="topbar-inner">{back && <button className="icon-btn back-btn" onClick={() => navigate(-1)} aria-label="Go back"><ArrowLeft size={20}/></button>}<NavLink to="/" className="brand"><span className="brand-mark"><Utensils size={18}/></span><span>smart<span className="brand-accent">dine</span></span></NavLink><div className="table-pill"><MapPin size={14}/><span>Table {tableId ? tableLabel(tableId) : '—'}</span></div></div></header>
}
export function BottomNav() {
  const { cartCount } = useApp()
  const items = [{ to:'/', label:'Home', icon:Home, end:true }, { to:'/search', label:'Search', icon:Search }, { to:'/orders', label:'Orders', icon:ClipboardList }, { to:'/help', label:'Help', icon:CircleHelp }, { to:'/cart', label:'Cart', icon:ShoppingBag }]
  return <nav className="bottom-nav">{items.map(({to,label,icon:Icon,end})=><NavLink key={to} to={to} end={end} className={({isActive})=>`nav-item ${isActive?'active':''}`}><span className="nav-icon"><Icon size={20}/>{label==='Cart'&&cartCount>0&&<i className="nav-badge">{cartCount}</i>}</span><span>{label}</span></NavLink>)}</nav>
}
export function Layout() { return <><Header/><main className="page-shell"><Outlet/></main><BottomNav/></> }
export function PageTitle({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) { return <div className="page-title">{eyebrow&&<p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{subtitle&&<p className="muted title-subtitle">{subtitle}</p>}</div> }
export function OfflineNotice() { const { offline, firebaseReady }=useApp(); return offline||!firebaseReady?<div className={`notice ${offline?'notice-warn':'notice-info'}`}><Clock3 size={15}/><span>{offline?'You’re offline. Your menu is available; reconnect to place an order.':'Preview menu · Connect Firebase to enable live ordering.'}</span></div>:null }
