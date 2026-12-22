import React from 'react'
import {Link} from 'react-router-dom'
import {useApp} from '../../context/AppContext'
import {formatVND,formatDateVN} from '../../utils/formatters'
export function PromotionsPage(){
 const {coupons,showToast}=useApp()
 const today=new Date(Date.now()+25200000).toISOString().slice(0,10)
 const valid=coupons.filter(c=>c.status==='active'&&c.startDate<=today&&c.endDate>=today&&c.usedCount<c.usageLimit&&['products','all'].includes(c.applicableTo))
 return <section className="wrap py-16"><div className="eyebrow">Cửa hàng An Nhiên</div><h1 className="text-4xl my-5">Ưu đãi mua sắm</h1>
 {valid.length?<><p>Sao chép mã và nhập tại giỏ hàng trước khi đặt mua.</p><div className="grid md:grid-cols-3 gap-6 my-10">{valid.map(c=><div key={c.code} className="rounded-2xl bg-white border border-stone-200 p-7 space-y-4"><h2 className="text-3xl">Giảm {c.discountType==='percent'?c.discountValue+'%':formatVND(c.discountValue)}</h2><p>Đơn từ {formatVND(c.minOrderValue)}</p><p>Đến hết {formatDateVN(c.endDate)}</p><button className="pill" onClick={async()=>{try{await navigator.clipboard.writeText(c.code);showToast('Đã sao chép mã '+c.code)}catch{showToast('Hãy nhập mã '+c.code+' tại giỏ hàng','info')}}}>Sao chép · {c.code}</button></div>)}</div></>:<p className="mb-6">Hiện chưa có mã ưu đãi. Mời bạn quay lại sau.</p>}
 <Link to="/products" className="underline">Xem sản phẩm</Link></section>
}
