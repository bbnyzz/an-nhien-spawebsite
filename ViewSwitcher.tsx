import React,{useEffect,useState} from 'react'
import {useLocation,Link} from 'react-router-dom'
import {Clock3,ArrowRight} from 'lucide-react'

import {useApp} from './context/AppContext'
import {serverDataStore} from './server/dataStore'
import {today} from './server/persistence'

export function ScrollTop(){
 const loc=useLocation()
 useEffect(()=>{window.scrollTo(0,0)},[loc.pathname])
 return null
}
export function Schedule(){
 const {services}=useApp()
 const [day,setDay]=useState(0)
 const [id,setId]=useState('')
 const active=services.filter(x=>x.status==='active')
 const s=active.find(x=>x.id===id)||active[0]
 if(!s)return null
 const date=today(day)
 const slots=serverDataStore.slots(date,s.id)
 const available=Object.entries(slots).filter(([t,n])=>n>0)
 return <section className="wrap timetable">
 <div className="eyebrow">Lịch hẹn tại spa</div>
 <div className="sectionTop"><h2>Chọn giờ thư giãn</h2><Link to="/booking">Xem lịch các ngày khác <ArrowRight size={17}/></Link></div>
 <div className="times"><div><label htmlFor="treatment">Dịch vụ</label>
 <select id="treatment" value={s.id} onChange={e=>setId(e.target.value)}>{active.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>
 <p className="flex gap-2 items-center text-sm mt-3"><Clock3 size={15}/>{s.durationMinutes} phút · {s.price.toLocaleString('vi-VN')}đ</p></div>
 <div><div className="flex gap-5 mb-4">{['Hôm nay','Ngày mai'].map((label,n)=><button key={n} aria-pressed={day===n} onClick={()=>setDay(n)}>{label} · {today(n).slice(5).split('-').reverse().join('/')}</button>)}</div>
 {available.length?<div className="flex flex-wrap gap-2">{Object.entries(slots).map(([t,n])=>n?<Link key={t} to={'/booking?resume=1&serviceId='+s.id+'&date='+date+'&time='+t}>{t}</Link>:<del key={t}>{t}</del>)}</div>:<Link className="underline" to={'/booking?serviceId='+s.id}>Chọn ngày khác để xem giờ trống</Link>}</div></div></section>
}
