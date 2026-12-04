import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Clock3, Search, Sparkles } from '../components/icons'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { OfflineNotice } from '../components/Layout'
import MenuCard from '../components/MenuCard'
import { normalizeSearch, tableLabel } from '../utils/format'
import { getMenuCategories } from '../utils/menu'
export default function Home(){
 const {tableId,menu,menuLoading}=useApp(),[category,setCategory]=useState('All'),[search,setSearch]=useState('')
 const categories=useMemo(()=>getMenuCategories(menu),[menu])
 const searchRef=useRef<HTMLInputElement>(null)
 useEffect(()=>{const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!(event.target instanceof HTMLInputElement)&&!(event.target instanceof HTMLTextAreaElement)){event.preventDefault();searchRef.current?.focus()}};window.addEventListener('keydown',onKeyDown);return()=>window.removeEventListener('keydown',onKeyDown)},[])
 const query=normalizeSearch(search)
 const items=useMemo(()=>menu.filter(x=>(category==='All'||x.category===category)&&normalizeSearch(`${x.name} ${x.description}`).includes(query)),[menu,category,query])
 return <>
  <OfflineNotice/>
  <section className="hero"><div className="hero-copy"><p className="eyebrow light">A little something delicious</p><h1>Good food.<br/><em>Good moments.</em></h1><p>Made with care, served just for you.</p><a href="#menu" className="hero-cta">Explore the menu <ArrowRight size={16}/></a></div><div className="hero-image" role="img" aria-label="Freshly prepared restaurant meal"><div className="hero-note"><Sparkles size={14}/> Fresh from our kitchen</div></div></section>
  <section className="welcome-strip"><div className="welcome-icon"><Clock3 size={18}/></div><div><strong>{tableId?`Table ${tableLabel(tableId)} detected`:'Welcome to SmartDine'}</strong><span>{tableId?"You're all set. Browse, order and relax.":'Scan the QR code at your table to start ordering.'}</span></div><span className="welcome-dot"/></section>
  <section id="menu" className="menu-section"><div className="section-heading"><div><p className="eyebrow">Made for this moment</p><h2>Explore the menu</h2></div><Link to="/search" className="text-link">Search menu <ArrowRight size={15}/></Link></div>
   <div className="search-field"><Search size={18}/><input ref={searchRef} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find something delicious..."/><kbd>/</kbd></div>
   <div className="category-row">{categories.map(cat=><button key={cat} onClick={()=>setCategory(cat)} className={`category-chip ${category===cat?'selected':''}`}>{cat}</button>)}</div>
   {menuLoading?<div className="food-grid">{[1,2,3].map(x=><div className="skeleton-card" key={x}/>)}</div>:items.length?<div className="food-grid">{items.map(item=><MenuCard key={item.id} item={item}/>)}</div>:<div className="empty-state"><span>🥣</span><h3>Nothing on the menu yet</h3><p>Try another category or search.</p></div>}
  </section>
  <section className="restaurant-note"><div className="note-image"/><div><p className="eyebrow">From our kitchen</p><h2>Thoughtfully made,<br/>beautifully served.</h2><p>Fresh ingredients, recipes we love, and a little extra care in every plate.</p><Link to="/info" className="text-link">A little about us <ArrowRight size={15}/></Link></div></section>
 </>
}
