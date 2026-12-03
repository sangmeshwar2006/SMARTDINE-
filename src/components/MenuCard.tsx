import { useState } from 'react'
import { Plus, Leaf, Drumstick } from './icons'
import type { MenuItem } from '../types'
import { money } from '../utils/format'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'

export default function MenuCard({ item }: { item: MenuItem }) {
 const { addToCart }=useApp(), navigate=useNavigate(), [added,setAdded]=useState(false)
 const add=(e:React.MouseEvent)=>{e.stopPropagation();if(!item.available)return;addToCart(item);setAdded(true);window.setTimeout(()=>setAdded(false),1200)}
 return <article className={`food-card ${!item.available?'unavailable':''}`} role="link" tabIndex={0} aria-label={`View ${item.name}`} onClick={()=>navigate(`/item/${item.id}`)} onKeyDown={e=>{if(e.target===e.currentTarget&&e.key==='Enter'){e.preventDefault();navigate(`/item/${item.id}`)}}}>
  <div className="food-image-wrap"><img className="food-image" src={item.image} alt={item.name} loading="lazy"/><span className={`diet-icon ${item.veg===false?'nonveg':''}`}>{item.veg===false?<Drumstick size={13}/>:<Leaf size={13}/>}</span>{item.popular&&<span className="popular-tag">Guest favourite</span>}{!item.available&&<span className="unavailable-overlay">Currently unavailable</span>}</div>
  <div className="food-content"><div className="food-title-row"><h3>{item.name}</h3><span className="food-price">{money(item.price)}</span></div><p className="food-description">{item.description}</p><div className="food-foot"><span className="food-category">{item.category}</span><button className={`add-btn ${added?'added':''}`} disabled={!item.available} onClick={add} aria-label={`Add ${item.name} to cart`}>{added?'Added':<Plus size={17}/>}</button></div></div>
 </article>
}
