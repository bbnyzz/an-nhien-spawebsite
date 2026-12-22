import React,{useState} from 'react'
import {Link,NavLink} from 'react-router-dom'
import {Menu,UserRound,ShoppingBag,CalendarDays} from 'lucide-react'
import {DrawerMenu} from './DrawerMenu'
import {useApp} from '../../context/AppContext'
export function Navbar(){
 const [open,setOpen]=useState(false)
 const {currentUser:u,cartCount}=useApp()
 return <><header className="anNav"><div className="wrap">
 <button className="hamb" aria-label="Danh mục" onClick={()=>setOpen(true)}><Menu/></button>
 <Link className="brand" to="/"><img width="49" src="/lotus.svg" alt=""/><span>An Nhiên<small>SPA & WELLNESS</small></span></Link>
 <nav>{Object.entries({'/':'Trang chủ','/services':'Dịch vụ','/products':'Sản phẩm','/promotions':'Ưu đãi','/about':'Về An Nhiên','/contact':'Liên hệ'}).map(([url,text])=><NavLink key={url} to={url}>{text}</NavLink>)}</nav>
 <div className="actions"><Link className="flex gap-1 items-center" aria-label={u?"Tài khoản":"Đăng nhập"} to={!u?'/login':u.role==='admin'?'/admin':u.role==='staff'?'/staff':'/account'}><UserRound/>{!u&&<span className="hidden xl:inline text-xs">Đăng nhập</span>}</Link><Link aria-label="Giỏ hàng" className="relative" to="/cart"><ShoppingBag/>{cartCount>0&&<sup>{cartCount}</sup>}</Link><Link className="pill" to="/booking"><CalendarDays size={17}/>Đặt lịch</Link></div>
 </div></header><DrawerMenu isOpen={open} onClose={()=>setOpen(false)}/></>
}
