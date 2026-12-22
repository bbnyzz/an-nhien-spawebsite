import {IMAGES} from '../assets/images'
const creds='an-nhien.offline.login.v2.'
export const today=(n=0)=>new Date(Date.now()+25200000+n*86400000).toISOString().slice(0,10)
const time=(n:number,m:number)=>new Date(Date.now()-n*86400000-m*60000).toISOString()
const images=new Map(Object.entries(IMAGES).map(([k,v])=>[v,k]))
export function save(key:string,value:unknown){
 const str=JSON.stringify(value,(_,v)=>typeof v==='string'&&images.has(v)?'@image/'+images.get(v):v)
 localStorage.setItem(creds+key,str)
}
export function load<T>(key:string,initial:T):T{
 const raw=localStorage.getItem(creds+key)
 if(raw)return JSON.parse(raw,(_,v)=>typeof v==='string'&&v.startsWith('@image/')?(IMAGES as any)[v.slice(7)]||v:v)
 if(key==='business')populate(initial)
 save(key,initial)
 return initial
}
const names=['Nguyễn Thu Trang','Trần Lan Anh','Vũ Minh Anh','Phạm Bảo Ngọc','Lê Hồng Vân','Nguyễn Nhật Hạ','Hồ Hà My','Trần Quốc Bảo','Đặng Bích Ngân','Phạm Tú Anh','Lê Kim Chi','Võ Gia Hân','Hoàng Thiên Kim','Mai An Bình','Đỗ Thùy Dương','Trần Minh Châu','Lý Quỳnh Như','Lê Hải Yến','Hà Phương Thảo','Đinh Lan Anh','Trương Minh Tú','Phạm Tường Vy','Lê Minh Khang','Nguyễn Ngọc Trâm']
const person=(name:string,i:number,role='customer')=>({id:role+'-'+i,name,role,email:role+i+'@example.test',phone:'000000'+String(1200+i),status:'active',createdAt:time(40+i,50)})
export const people=names.map((n,i)=>person(n,i))
Object.assign(people[0],{email:'khachhang@gmail.com',phone:'0912345678'})
Object.assign(people[1],{email:'lananh@gmail.com',phone:'0987654321'})
export const owner={...person('Quản Trị Viên An Nhiên',80,'admin'),email:'admin@annhienspa.vn',phone:'0901234567'}
export const team=load('team',['Nguyễn Mai Lan','Nguyễn Thu Hà','Đinh Minh Phương'].map((n,i)=>({...person(n,40+i,'staff'),...(i===0?{email:'nhanvien@annhienspa.vn',phone:'0933221100'}:{})})))
function populate(db:any){
 db.users=people
 const slots=['09:00','10:30','13:30','15:00','16:30','18:00']
 const now=new Date(Date.now()+25200000).toISOString().slice(11,16)
 db.coupons.forEach((c:any,i:number)=>{c.startDate=today(-12);c.endDate=today([9,15,6,-1][i]);c.usedCount=[21,12,43,3][i]})
 let j=0
 for(let day=-9;day<=4;day++){
  const visits=day===1?[0,1,1,1,2,3,3,4,5]:day===0?[0,0,1,2,2,3,4,5]:day>1?[1,3,4]:[0,1,2,3,5]
  visits.forEach((h,k)=>{
   const slot=slots[h],past=day<0||day===0&&slot<now
   const u=people[day===2&&k===1||day===-5&&k===2?0:1+(j*7)%23]
   const s=db.services[[0,1,0,4,2,1,3,5,6,7,0][j%11]]
   const status=day<0&&j%17===2?'cancelled':past?'completed':u.id!==people[0].id&&j%3===0?'pending':'confirmed'
   const paid=['confirmed','completed'].includes(status)
   const staff=team[k%team.length]||{id:'',name:''}
   db.bookings.push({id:'AN-BK-'+(4720+j),userId:u.id,customerName:u.name,customerPhone:u.phone,customerEmail:u.email,date:today(day),timeSlot:slot,serviceId:s.id,serviceName:s.name,servicePrice:s.price,totalAmount:s.price,depositAmount:s.price*.3,remainingAmount:status==='completed'?0:s.price*(paid?.7:1),depositPaid:paid,paymentStatus:paid?'deposit_paid':'unpaid',status,createdAt:time(Math.max(0,1-day),12+(j*37)%410),notes:['Ưu tiên phòng yên tĩnh.','','','Mình muốn dùng tinh dầu hương nhẹ.','',''][j%6],assignedStaffId:staff.id,assignedStaffName:staff.name})
   j++
  })
 }
 db.bookings.sort((a:any,b:any)=>b.createdAt.localeCompare(a.createdAt))
 for(let i=0;i<23;i++){
  const u=people[i===3?0:(i*5)%23+1]
  const status=i<2?'pending':i<4?'shipping':i===7?'cancelled':'completed'
  const items=[db.products[i%8],...(i%3===0?[db.products[(i+3)%8]]:[])].map(({id,code,name,price,imageUrl}:any)=>({productId:id,code,name,price,imageUrl,quantity:1}))
  const total=items.reduce((a:number,p:any)=>a+p.price,0)
  db.orders.push({id:'AN-OD-'+(2318-i),userId:u.id,customerName:u.name,customerEmail:u.email,customerPhone:u.phone,items,subtotal:total,totalAmount:total,discountAmount:0,paymentMethod:'cod',paymentStatus:status==='completed'?'paid':'pending',status,createdAt:time(Math.floor(i/2),18+150*(i%2)),shippingAddress:['12 Đường số 4, Thảo Điền','35 Đường số 6, An Phú','28 Đường số 8, Bình Trưng'][i%3]+', TP.HCM'})
 }
 db.messages=['Chiều mai spa còn phòng cho hai người lúc 16 giờ 30 không ạ?','Mình muốn đổi lịch massage sang cuối tuần, nhờ spa tư vấn giúp.','Mình có thể nhận sản phẩm trực tiếp tại spa sau buổi hẹn không?','Cho mình hỏi liệu trình chăm sóc da mặt kéo dài bao lâu?','Mình muốn mua quà sinh nhật cho mẹ, spa có phiếu quà tặng không?'].map((message,i)=>({...people[i+3],id:'MSG-'+(853-i),message,status:i<2?'unread':i===2?'read':'replied',subject:['Lịch cho hai người','Đổi giờ hẹn','Nhận hàng tại spa','Chăm sóc da mặt','Quà tặng'][i],createdAt:time(Math.floor(i/2),9+i*65)}))
}
