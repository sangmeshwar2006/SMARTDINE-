import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import { CartPage, HelpPage, InfoPage, ItemPage, OrderPage, OrdersPage, SearchPage } from './pages/Pages'
export default function App(){return <Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="search" element={<SearchPage/>}/><Route path="cart" element={<CartPage/>}/><Route path="orders" element={<OrdersPage/>}/><Route path="order/:id" element={<OrderPage/>}/><Route path="help" element={<HelpPage/>}/><Route path="info" element={<InfoPage/>}/><Route path="item/:id" element={<ItemPage/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes>}
