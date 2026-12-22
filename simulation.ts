import {changePassword,matches} from './passwords'
import {serverDataStore as db} from './server/dataStore'
import {load,save,people,team,owner} from './server/persistence'
const members=load<any[]>('members',people.slice(0,2))
function setUser(user:any){
 sessionStorage.setItem('anspa_login_current_user',JSON.stringify(user))
 sessionStorage.setItem('anspa_login_auth_token',user.id)
}
const accounts=()=>[...members,...team,owner]
function find(identifier:string){
 const key=identifier.trim().toLowerCase()
 return accounts().find(u=>u.email.toLowerCase()===key || u.phone.replace(/[ .-]/g,'')===key.replace(/[ .-]/g,''))
}
export async function simulate(url:string,init:RequestInit={}){
 const uri=new URL(url,'https://example.test')
 const [,,scope,action,id,op]=uri.pathname.split('/')
 const body=JSON.parse(String(init.body||'{}')),method=init.method||'GET'
 const user=accounts().find(u=>u.status==='active'&&u.id===sessionStorage.getItem('anspa_login_auth_token'))
 const send=(v:any,status=200)=>new Response(JSON.stringify(v),{status,headers:{'content-type':'application/json'}})
 const ok=(data?:any)=>send({success:true,data})
 const fail=(error='Vui lòng kiểm tra thông tin.')=>send({success:false,error,message:error},400)
 if(scope==='auth'){
  if(action==='me')return user?send({success:true,user}):fail()
  if(action==='logout'){sessionStorage.removeItem('anspa_login_current_user');sessionStorage.removeItem('anspa_login_auth_token');return ok()}
  if(action==='forgot-password'){
    return send(db.createPublicContactMessage({name:'Hỗ trợ tài khoản',email:'',phone:'',subject:'Quên mật khẩu',message:'Yêu cầu hỗ trợ cho '+body.identifier}))
  }
  if(action==='profile'&&user){
   if(find(body.phone)&&find(body.phone).id!==user.id)return fail()
   Object.assign(user,{name:body.name,phone:body.phone})
   const m=members.find(x=>x.id===user.id)
   if(m){Object.assign(m,user);save('members',members)}
   setUser(user);return ok()
  }
  if(action==='register'){
   if(find(body.email)||find(body.phone))return fail('Email hoặc số điện thoại đã được sử dụng.')
   if(!body.password||body.password.length<6)return fail('Mật khẩu cần ít nhất 6 ký tự.')
   const u={...people[0],id:'C'+Date.now(),email:body.email,name:body.name,phone:body.phone,createdAt:new Date().toISOString()}
   await changePassword(u.id,body.password);members.push(u);save('members',members);return send({success:true,token:u.id,user:u})
  }
  if(action==='login'){
   const u=find(body.identifier)
   if(!u||u.status!=='active'||(body.role&&body.role!==u.role)||!await matches(u.id,body.password))return fail('Email, số điện thoại hoặc mật khẩu không chính xác.')
   return send({success:true,user:u,token:u.id})
  }
  return fail()
 }
 if(scope==='public'){
  if(action==='slots')return send(db.slots(uri.searchParams.get('date')||'',uri.searchParams.get('serviceId')||''))
  if(action==='services')return ok(db.getPublicServices())
  if(action==='products')return ok(db.getPublicProducts())
  if(action==='coupons')return ok(db.getPublicCoupons())
  if(action==='settings')return ok(db.getPublicSettings())
  if(action==='contact')return send(db.createPublicContactMessage(body))
  if(!user)return fail()
  const d={...body,userId:user.id,customerEmail:user.email}
  if(action==='bookings')return send(db.createPublicBooking(d))
  if(action==='orders')return send(db.createPublicOrder(d))
  if(action==='my-bookings')return ok(db.getCustomerBookings(user.email))
  if(action==='my-orders')return ok(db.getCustomerOrders(user.email))
  if(action==='booking-reschedule')return send(db.rescheduleCustomerBooking(d.bookingId,d.newDate,d.newTime,user.email))
  if(action==='booking-cancel')return send(db.cancelCustomerBooking(d.bookingId,user.role==='admin'?undefined:user.email))
 }
 if(!user||user.role==='customer'||scope==='admin'&&user.role!=='admin')return fail()
 if(method==='GET'){
  const routes:any={bookings:()=>scope==='staff'?db.getStaffBookings():db.getAllBookings(),services:()=>db.getAllServicesAdmin(),products:()=>db.getAllProductsAdmin(),customers:()=>db.getAllCustomers(),coupons:()=>db.getAllCouponsAdmin(),messages:()=>db.getAllMessages(),orders:()=>db.getAllOrders(),staff:()=>team,stats:()=>db.getAdminDashboardStats(),settings:()=>db.getPublicSettings()}
  return ok(routes[action]?.())
 }
 let success:any
 switch(action){
  case 'bookings':success=scope==='staff'?db.updateBookingStatusStaff(id,body.status,body.staffNotes):db.updateBookingStatusAdmin(id,body.status,body.paymentStatus);break
  case 'orders':success=db.updateOrderStatusAdmin(id,body.status,body.paymentStatus);break
  case 'messages':success=method==='DELETE'?db.deleteMessageAdmin(id):db.updateMessageStatusAdmin(id,body.status);break
  case 'services':success=op?db.toggleServiceStatusAdmin(id):db.saveServiceAdmin(body);break
  case 'products':success=op?db.updateProductStockAdmin(id,body.stock):db.saveProductAdmin(body);break
  case 'settings':db.saveSettingsAdmin(body);break
  case 'coupons':success=id?db.deleteCouponAdmin(id):db.saveCouponAdmin(body);break
  case 'staff':{
   const member=team.find(x=>x.id===id)
   if(method==='POST'){
    if(find(body.email)||find(body.phone))return fail('Email hoặc số điện thoại đã được sử dụng.')
    const {password,...fields}=body
    const uid='NV'+Date.now()
    await changePassword(uid,password)
    team.push({...fields,id:uid,role:'staff',status:'active',createdAt:new Date().toISOString()})
   }
   if(member&&op==='status')member.status=body.status
   if(member&&method==='DELETE')team.splice(team.indexOf(member),1)
   if(member&&op==='password')await changePassword(member.id,body.password)
   save('team',team);break
  }
  default:return fail()
 }
 return success===false?fail():ok()
}
