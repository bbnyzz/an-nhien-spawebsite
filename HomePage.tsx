import {Picture} from '../../Picture'
import {Schedule} from '../../ViewSwitcher'
import React,{useState} from 'react'
import {Link} from 'react-router-dom'
import {useApp} from '../../context/AppContext'
import {formatVND} from '../../utils/formatters'
import {ArrowRight,ArrowUpRight,ChevronLeft,ChevronRight,Clock3,Phone,MapPin,CalendarDays} from 'lucide-react'
import {IMAGES} from '../../assets/images'

const slides=[
 [IMAGES.serviceMassageTherapy,'Thả lỏng cơ thể,','an yên tâm trí','Để hơi ấm từ đá nóng và từng nhịp massage nhẹ nhàng xoa dịu đôi vai sau một ngày dài.'],
 [IMAGES.serviceFacialTreatment,'Dành chút dịu êm','cho làn da','Từ bước làm sạch đến đắp mặt nạ, chọn cách chăm sóc phù hợp với làn da của bạn.'],
 [IMAGES.heroSpaAmbiance,'Một khoảng lặng','dành riêng bạn','Chọn khung giờ thuận tiện và để An Nhiên chuẩn bị buổi hẹn của bạn.']
]
export function HomePage(){
 const {services,settings:s,products}=useApp()
 const [i,set]=useState(0)
 const [image,first,last,copy]=slides[i]
 return <div className="anHome">
 <section className="anHero">
 <Picture className="back" key={image} src={image} alt="" fetchPriority="high"/>
 <div className="wrap"><div aria-live="polite">
 <div className="eyebrow">An Nhiên Spa & Wellness</div>
 <h1>{first}<br/><em>{last}</em></h1>
 <p>{copy}</p>
 <div className="heroBtns"><Link className="pill" to="/booking"><CalendarDays size={19}/>Đặt lịch ngay</Link><Link to="/services">Xem dịch vụ <ArrowRight size={18}/></Link></div>
 </div>
 <div className="slider"><span>0{i+1}</span><div><b style={{left:i*100/3+'%'}}/></div>03
 <button aria-label="Ảnh trước" onClick={()=>set((i+2)%3)}><ChevronLeft/></button><button aria-label="Ảnh tiếp theo" onClick={()=>set((i+1)%3)}><ChevronRight/></button></div>
 </div></section>
 <div className="infoBar"><div className="wrap">
 <Link to="/contact"><MapPin/><div><strong>Địa chỉ spa</strong>{s.address}</div></Link>
 <div><Clock3/><div><strong>Giờ mở cửa</strong>{s.openingHours.replace('(Tất cả các ngày trong tuần)','hằng ngày')}</div></div>
 <Link to="/contact"><Phone/><div><strong>Hotline tư vấn</strong>{s.hotline}</div></Link>
 </div></div>
 <Schedule/><section className="wrap rituals"><div className="eyebrow">Chăm sóc tại spa</div><div className="sectionTop"><h2>Liệu trình nổi bật</h2><Link to="/services">Tất cả dịch vụ <ArrowRight size={18}/></Link></div>
 <div className="ritualGrid">{services.filter(x=>x.status==='active').slice(0,3).map(x=><Link key={x.id} to={'/services/'+x.id}><div><Picture src={x.imageUrl} alt={x.categoryName}/><span><ArrowUpRight/></span></div><h3>{x.name}</h3><p><Clock3 size={16}/>{x.durationMinutes} phút <b>{formatVND(x.price)}</b></p></Link>)}</div>
 </section>
 {products.some(x=>x.status==='active')&&<section className="wrap boutique"><Picture loading="lazy" src={products.find(x=>x.status==='active')?.imageUrl} alt="Mỹ phẩm An Nhiên"/><div><div className="eyebrow">Cửa hàng An Nhiên</div><h2>Chăm sóc tại nhà</h2><p>Chọn sản phẩm làm sạch, dưỡng ẩm và chăm sóc cơ thể cho thói quen hằng ngày của bạn.</p><Link className="pill" to="/products">Xem sản phẩm <ArrowRight size={18}/></Link></div></section>}
 </div>
}
