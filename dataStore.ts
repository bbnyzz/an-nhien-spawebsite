import { load, save } from './persistence';
const randomUUID=()=>crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase()
import {
  Booking,
  Order,
  ServiceItem,
  ProductItem,
  Coupon,
  ContactMessage,
  SpaSettings,
  User
} from '../types';
import {
  SEED_SERVICES,
  SEED_PRODUCTS,
  SEED_COUPONS,
  SEED_SETTINGS,
  SEED_USERS,
  SEED_BOOKINGS,
  SEED_ORDERS,
  SEED_MESSAGES
} from '../data/seedData';
import {
  calculateCancellationRefund,
  canRescheduleBooking,
  generateBookingId,
  generateOrderId
} from '../utils/formatters';

/**
 */
export class ServerDataStore {
  private services: ServiceItem[] = JSON.parse(JSON.stringify(SEED_SERVICES));
  private products: ProductItem[] = JSON.parse(JSON.stringify(SEED_PRODUCTS));
  private coupons: Coupon[] = JSON.parse(JSON.stringify(SEED_COUPONS));
  private settings: SpaSettings = JSON.parse(JSON.stringify(SEED_SETTINGS));
  
  // Private Data (Requires Admin Authorization)
  private bookings: Booking[] = [];
  private orders: Order[] = [];
  private messages: ContactMessage[] = [];
  private users: User[] = [];

  constructor() {
    const state = load('business', {services: this.services,products: this.products,coupons: this.coupons,settings: this.settings,bookings: this.bookings,orders: this.orders,messages: this.messages,users: this.users});
    this.services = state.services;
    this.products = state.products;
    this.coupons = state.coupons;
    this.settings = state.settings;
    this.bookings = state.bookings;
    this.orders = state.orders;
    this.messages = state.messages;
    this.users = state.users;
  }
  persist() { save('business', {services: this.services,products: this.products,coupons: this.coupons,settings: this.settings,bookings: this.bookings,orders: this.orders,messages: this.messages,users: this.users}); }
  slots(date:string,serviceId:string,except?:string) {
    const service=this.services.find(s=>s.id===serviceId&&s.status==='active')
    const slots:Record<string,number>={}
    const day=Date.parse(date+'T00:00:00Z')
    if(!service||!Number.isFinite(day)||new Date(day).toISOString().slice(0,10)!==date)return slots
    const minutes=(t:string)=>Number(t.slice(0,2))*60+Number(t.slice(3))
    const active=this.bookings.filter(b=>b.id!==except&&b.date===date&&b.status!=='cancelled')
    for(const t of ['09:00','10:30','13:30','15:00','16:30','18:00','19:30']){
      const start=minutes(t),end=start+service.durationMinutes
      if(end>1230||Date.parse(date+'T'+t+':00+07:00')<=Date.now())continue
      const occupied=active.filter(b=>minutes(b.timeSlot)<end && minutes(b.timeSlot)+(this.services.find(s=>s.id===b.serviceId)?.durationMinutes??90)>start)
      slots[t]=Math.max(0,3-occupied.length)
    }
    return slots
  }
  // --- PUBLIC CATALOG ACCESS ---
  getPublicServices(): ServiceItem[] {
    return this.services.filter((s) => s.status === 'active');
  }

  getPublicProducts(): ProductItem[] {
    return this.products.filter((p) => p.status === 'active');
  }

  getPublicCoupons(): Coupon[] {
    return this.coupons.filter((c) => c.status === 'active');
  }

  getPublicSettings(): SpaSettings {
    return this.settings;
  }

  // --- PUBLIC CUSTOMER ACTIONS (No Leaks) ---
  createPublicBooking(data: {
    serviceId: string;
    serviceName: string;
    servicePrice: number;
    date: string;
    timeSlot: string;
    userId:string; customerName: string;
    customerPhone: string;
    customerEmail: string;
    notes?: string;
  }): { success: boolean; bookingId?: string; message?: string } {
    const service = this.services.find(s => s.id === data.serviceId && s.status === 'active');
    if (!service || !(this.slots(data.date,data.serviceId)[data.timeSlot]>0)) return {success:false,message:'Dịch vụ hoặc khung giờ không khả dụng.'};
    if (![data.customerName,data.customerPhone,data.customerEmail].every(v => typeof v === 'string' && v.trim())) return {success:false,message:'Thiếu thông tin liên hệ.'};
    if(this.bookings.some(b=>b.userId===data.userId&&b.date===data.date&&b.timeSlot===data.timeSlot&&b.status!=='cancelled'))return {success:false,message:'Bạn đã có lịch vào giờ này.'}
    data.servicePrice = service.price; data.serviceName = service.name;
    const depositAmount = Math.round(data.servicePrice * (this.settings.depositRate || 0.3));
    const remainingAmount = data.servicePrice - depositAmount;
    const newId = 'AN-BK-' + randomUUID();

    const newBooking: Booking = {
      id: newId,
      userId:data.userId,
      customerName: data.customerName.trim(),
      customerPhone: data.customerPhone.trim(),
      customerEmail: data.customerEmail.trim().toLowerCase(),
      serviceId: data.serviceId,
      serviceName: data.serviceName,
      servicePrice: data.servicePrice,
      date: data.date,
      timeSlot: data.timeSlot,
      notes: data.notes?.trim() || '',
      totalAmount: data.servicePrice,
      depositAmount,
      remainingAmount: data.servicePrice,
      depositPaid: false,
      paymentStatus: 'unpaid',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    this.bookings.unshift(newBooking);

    // Record or update registered customer list
    this.ensureCustomerUser(newBooking.customerEmail, newBooking.customerName, newBooking.customerPhone);

    return { success: true, bookingId: newId, message: 'Đặt lịch thành công!' };
  }

  createPublicOrder(data: {
    userId:string; customerName: string;
    customerPhone: string;
    customerEmail: string;
    totalAmount:number; shippingAddress: string;
    items: Array<{ productId: string; quantity: number }>;
    notes?: string;
    couponCode?: string;
    paymentMethod: 'cod' | 'card_simulation';
  }): { success: boolean; orderId?: string; message?: string } {
    if (!data.items || data.items.length === 0) {
      return { success: false, message: 'Giỏ hàng đang trống.' };
    }

    if (data.paymentMethod !== 'cod' || new Set(data.items.map(i => i.productId)).size !== data.items.length || data.items.some(i => !Number.isSafeInteger(i.quantity) || i.quantity <= 0)) return {success:false,message:'Phương thức thanh toán hoặc số lượng không hợp lệ.'};
    if (![data.customerName,data.customerPhone,data.customerEmail,data.shippingAddress].every(v => typeof v === 'string' && v.trim())) return {success:false,message:'Thiếu thông tin giao hàng.'};
    // Verify stock and build items
    let subtotal = 0;
    const orderItems: Order['items'] = [];

    for (const cartItem of data.items) {
      const prod = this.products.find((p) => p.id === cartItem.productId && p.status === 'active');
      if (!prod) {
        return { success: false, message: `Sản phẩm ${cartItem.productId} không tồn tại.` };
      }
      if (prod.stock < cartItem.quantity) {
        return { success: false, message: `Sản phẩm "${prod.name}" chỉ còn ${prod.stock} trong kho.` };
      }
      subtotal += prod.price * cartItem.quantity;
      orderItems.push({
        productId: prod.id,
        code: prod.code,
        name: prod.name,
        price: prod.price,
        quantity: cartItem.quantity,
        imageUrl: prod.imageUrl
      });
    }

    // Calculate discount
    let discountAmount = 0;
    if (data.couponCode) {
      const coupon = this.coupons.find(
        (c) => c.code.toUpperCase() === data.couponCode?.toUpperCase() && c.status === 'active'
      );
      if (coupon && subtotal >= coupon.minOrderValue && coupon.usedCount < coupon.usageLimit && ['all','products'].includes(coupon.applicableTo) && coupon.startDate <= new Date(Date.now()+25200000).toISOString().slice(0,10) && coupon.endDate >= new Date(Date.now()+25200000).toISOString().slice(0,10)) {
        if (coupon.discountType === 'percent') {
          discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
        } else {
          discountAmount = coupon.discountValue;
        }
      } else return {success:false,message:'Mã ưu đãi không còn áp dụng được. Vui lòng kiểm tra giỏ hàng.'};
    }

    const totalAmount = Math.max(0, subtotal - discountAmount);
    if(totalAmount!==data.totalAmount||typeof data.notes!=='string'&&data.notes!=null)return {success:false,message:'Vui lòng tải lại giỏ hàng để kiểm tra giá.'}
    if(data.couponCode)this.coupons.find(c=>c.code.toUpperCase()===data.couponCode!.toUpperCase())!.usedCount++
    const orderId = 'AN-OD-' + randomUUID();

    // Decrement stock
    for (const item of orderItems) {
      const p = this.products.find((x) => x.id === item.productId);
      if (p) {
        p.stock = Math.max(0, p.stock - item.quantity);
      }
    }

    const newOrder: Order = {
      id: orderId,
      userId:data.userId,
      customerName: data.customerName.trim(),
      customerPhone: data.customerPhone.trim(),
      customerEmail: data.customerEmail.trim().toLowerCase(),
      shippingAddress: data.shippingAddress.trim(),
      items: orderItems,
      subtotal,
      discountAmount,
      couponCode: data.couponCode?.trim(),
      totalAmount,
      paymentMethod: data.paymentMethod,
      paymentStatus: 'pending',
      status: 'pending',
      createdAt: new Date().toISOString(),
      notes: data.notes?.trim()
    };

    this.orders.unshift(newOrder);

    this.ensureCustomerUser(newOrder.customerEmail, newOrder.customerName, newOrder.customerPhone);

    return { success: true, orderId, message: 'Đặt hàng thành công!' };
  }

  createPublicContactMessage(data: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }): { success: boolean; message: string } {
    const newMsg: ContactMessage = {
      id: `MSG-${randomUUID()}`,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      subject: data.subject.trim(),
      message: data.message.trim(),
      createdAt: new Date().toISOString(),
      status: 'unread'
    };
    this.messages.unshift(newMsg);
    return { success: true, message: 'Đã gửi lời nhắn thành công!' };
  }

  // Scoped Customer self-inquiry (no dumping of other customers' data)
  getCustomerBookings(email: string): Booking[] {
    const clean = (email || '').trim().toLowerCase();
    if (!clean) return [];
    return this.bookings.filter((b) => b.customerEmail.toLowerCase() === clean);
  }

  getCustomerOrders(email: string): Order[] {
    const clean = (email || '').trim().toLowerCase();
    if (!clean) return [];
    return this.orders.filter((o) => o.customerEmail.toLowerCase() === clean);
  }

  rescheduleCustomerBooking(bookingId: string, newDate: string, newTime: string, customerEmail?: string): { success: boolean; message: string } {
    const b = this.bookings.find((item) => item.id === bookingId);
    if (!b) return { success: false, message: 'Không tìm thấy lịch hẹn.' };
    if (customerEmail && b.customerEmail.toLowerCase() !== customerEmail.toLowerCase()) {
      return { success: false, message: 'Bạn không có quyền thao tác trên lịch hẹn này.' };
    }
    const check = canRescheduleBooking(b);
    if (!check.allowed) {
      return { success: false, message: check.reason || 'Không thể đổi lịch.' };
    }
    if (!(this.slots(newDate,b.serviceId,b.id)[newTime]>0)) return {success:false,message:'Khung giờ không khả dụng.'};
    (b.rescheduleHistory??=[]).push({oldDate:b.date,oldTime:b.timeSlot,newDate,newTime,changedAt:new Date().toISOString()});
    b.status='pending'
    b.date = newDate;
    b.timeSlot = newTime;
    return { success: true, message: 'Đổi lịch hẹn thành công.' };
  }

  cancelCustomerBooking(bookingId: string, customerEmail?: string): { success: boolean; message: string; refundAmount?: number } {
    const b = this.bookings.find((item) => item.id === bookingId);
    if (!b) return { success: false, message: 'Không tìm thấy lịch hẹn.' };
    if (customerEmail && b.customerEmail.toLowerCase() !== customerEmail.toLowerCase()) {
      return { success: false, message: 'Bạn không có quyền thao tác trên lịch hẹn này.' };
    }
    if (b.status === 'cancelled' || b.status === 'completed') {
      return { success: false, message: 'Lịch hẹn này đã được hủy trước đó.' };
    }

    const calc = calculateCancellationRefund(b);
    b.status = 'cancelled';
    b.cancelledAt = new Date().toISOString();
    b.refundAmount = calc.refundAmount;
    b.retainedAmount = calc.retainedAmount;
    const msg = calc.refundAmount ? 'Đã hủy lịch. Spa sẽ đối soát và xử lý khoản hoàn tiền theo chính sách.' : 'Đã hủy lịch. Không có khoản cọc cần hoàn.';
    return {
      success: true,
      message: msg,
      refundAmount: calc.refundAmount
    };
  }

  // --- PROTECTED ADMIN OPERATIONS (Requires Admin Token) ---
  getAllBookings(): Booking[] {
    return this.bookings;
  }

  updateBookingStatusAdmin(id: string, status: Booking['status'], paymentStatus?: Booking['paymentStatus']): boolean {
    const b = this.bookings.find((item) => item.id === id);
    if (!b) return false;
    if(b.status==='cancelled'&&status!=='cancelled')return false
    if(status==='cancelled'&&b.status!=='cancelled')return this.cancelCustomerBooking(id).success
    b.status = status;
    if (paymentStatus) { b.paymentStatus = paymentStatus; b.depositPaid = paymentStatus === 'deposit_paid'; b.remainingAmount = b.totalAmount - (b.depositPaid ? b.depositAmount : 0); }
    return true;
  }

  getAllOrders(): Order[] {
    return this.orders;
  }

  updateOrderStatusAdmin(id: string, status: Order['status'], paymentStatus?: Order['paymentStatus']): boolean {
    const o = this.orders.find((item) => item.id === id);
    if (!o) return false;
    if(o.status==='cancelled'&&status!=='cancelled')return false
    if(o.status!=='cancelled'&&status==='cancelled'){
      for(const item of o.items){const p=this.products.find(x=>x.id===item.productId);if(p)p.stock+=item.quantity}
      const c=this.coupons.find(x=>x.code===o.couponCode);if(c)c.usedCount=Math.max(0,c.usedCount-1)
    }
    o.status = status;
    if (paymentStatus) o.paymentStatus = paymentStatus;
    return true;
  }

  getAllCustomers(): User[] {
    return this.users.filter((u) => u.role === 'customer');
  }

  getAllMessages(): ContactMessage[] {
    return this.messages;
  }

  updateMessageStatusAdmin(id: string, status: ContactMessage['status']): boolean {
    const m = this.messages.find((item) => item.id === id);
    if (!m) return false;
    m.status = status;
    return true;
  }

  deleteMessageAdmin(id: string): boolean {
    const idx = this.messages.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    this.messages.splice(idx, 1);
    return true;
  }

  getAllServicesAdmin(): ServiceItem[] {
    return this.services;
  }

  saveServiceAdmin(service: ServiceItem): void {
    const idx = this.services.findIndex((s) => s.id === service.id);
    if (idx >= 0) {
      this.services[idx] = service;
    } else {
      this.services.unshift(service);
    }
  }

  toggleServiceStatusAdmin(id: string): boolean {
    const s = this.services.find((item) => item.id === id);
    if (!s) return false;
    s.status = s.status === 'active' ? 'inactive' : 'active';
    return true;
  }

  getAllProductsAdmin(): ProductItem[] {
    return this.products;
  }

  saveProductAdmin(product: ProductItem): void {
    const idx = this.products.findIndex((p) => p.id === product.id);
    if (idx >= 0) {
      this.products[idx] = product;
    } else {
      this.products.unshift(product);
    }
  }

  updateProductStockAdmin(productId: string, newStock: number): boolean {
    const p = this.products.find((item) => item.id === productId);
    if (!p) return false;
    p.stock = Math.max(0, newStock);
    return true;
  }

  getAllCouponsAdmin(): Coupon[] {
    return this.coupons;
  }

  saveCouponAdmin(coupon: Coupon): void {
    const idx = this.coupons.findIndex((c) => c.id === coupon.id);
    if (idx >= 0) {
      this.coupons[idx] = coupon;
    } else {
      this.coupons.unshift(coupon);
    }
  }

  deleteCouponAdmin(id: string): boolean {
    const idx = this.coupons.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    this.coupons.splice(idx, 1);
    return true;
  }

  saveSettingsAdmin(settings: SpaSettings): void {
    this.settings = settings;
  }

  getAdminDashboardStats() {
    const todayStr = new Date().toISOString().split('T')[0];
    const totalBookings = this.bookings.length;
    const todayBookings = this.bookings.filter((b) => b.date === todayStr && b.status !== 'cancelled').length;
    const pendingBookings = this.bookings.filter((b) => b.status === 'pending').length;
    const completedBookings = this.bookings.filter((b) => b.status === 'completed').length;
    const cancelledBookings = this.bookings.filter((b) => b.status === 'cancelled').length;

    const totalDepositRecorded = this.bookings.reduce((sum, b) => {
      if (b.status === 'cancelled') {
        return sum + (b.retainedAmount || 0);
      }
      return sum + (b.depositPaid ? b.depositAmount : 0);
    }, 0);

    const totalOrders = this.orders.length;
    const pendingOrders = this.orders.filter((o) => o.status === 'pending' || o.status === 'processing').length;
    const totalOrderRevenue = this.orders
      .filter((o) => o.status !== 'cancelled' && o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const customersCount = this.users.filter((u) => u.role === 'customer').length;
    const activeServicesCount = this.services.filter((s) => s.status === 'active').length;
    const activeProductsCount = this.products.filter((p) => p.status === 'active').length;

    return {
      totalBookings,
      todayBookings,
      pendingBookings,
      completedBookings,
      cancelledBookings,
      totalDepositRecorded,
      totalOrders,
      pendingOrders,
      totalOrderRevenue,
      customersCount,
      activeServicesCount,
      activeProductsCount
    };
  }

  // --- STAFF WORKSPACE METHODS ---
  getStaffBookings(): Booking[] {
    return [...this.bookings].sort((a, b) => new Date(`${b.date}T${b.timeSlot}`).getTime() - new Date(`${a.date}T${a.timeSlot}`).getTime());
  }

  updateBookingStatusStaff(
    bookingId: string,
    status: Booking['status'],
    staffNotes?: string
  ): boolean {
    const booking = this.bookings.find((b) => b.id === bookingId);
    if (!booking) return false;
    if(booking.status==='cancelled'||booking.status==='completed'||!['pending','confirmed','completed','cancelled'].includes(status))return false
    if(status==='cancelled')return this.cancelCustomerBooking(bookingId).success
    booking.status = status;
    if (staffNotes !== undefined) {
      booking.staffNotes = staffNotes;
    }
    return true;
  }

  private ensureCustomerUser(email: string, name: string, phone: string) {
    const existing = this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!existing) {
      this.users.push({
        id: `USR-${Date.now().toString().slice(-6)}`,
        name,
        email,
        phone,
        role: 'customer',
        createdAt: new Date().toISOString(),
        status: 'active'
      });
    }
  }
}

const store = new ServerDataStore();
export const serverDataStore = new Proxy(store, {get(target, key, receiver) {
 const value = Reflect.get(target,key,receiver);
 if (typeof value !== 'function' || !/^(create|update|save|toggle|delete|cancel|reschedule)/.test(String(key))) return value;
 return (...args: unknown[]) => { const result = value.apply(target,args); if (result !== false && result?.success !== false) target.persist(); return result; };
}});
