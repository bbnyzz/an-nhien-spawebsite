import {
  User,
  ServiceItem,
  ProductItem,
  Booking,
  Order,
  Coupon,
  ContactMessage,
  SpaSettings,
  CartItem
} from '../types';
import {
  SEED_USERS,
  SEED_SERVICES,
  SEED_PRODUCTS,
  SEED_BOOKINGS,
  SEED_ORDERS,
  SEED_COUPONS,
  SEED_MESSAGES,
  SEED_SETTINGS
} from '../data/seedData';
import { resolveImageUrl } from '../assets/images';

const KEYS = {
  USERS: 'anspa_login_users',
  SERVICES: 'anspa_login_services',
  PRODUCTS: 'anspa_login_products',
  BOOKINGS: 'anspa_login_bookings',
  ORDERS: 'anspa_login_orders',
  COUPONS: 'anspa_login_coupons',
  MESSAGES: 'anspa_login_messages',
  SETTINGS: 'anspa_login_settings',
  CURRENT_USER: 'anspa_login_current_user',
  CART: 'anspa_login_cart',
  SPIN_STATUS: 'anspa_login_spin_status'
};

export const STORAGE_CHANGE_EVENT = 'anspa_login_storage_change';

function emitChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STORAGE_CHANGE_EVENT));
  }
}

function getStoredItem<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaultValue));
      return defaultValue;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

function setStoredItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    emitChange();
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
}

export const StorageService = {
  getCurrentUser(): User | null {
    return sessionStorage.getItem('anspa_login_auth_token')?JSON.parse(sessionStorage.getItem(KEYS.CURRENT_USER)||'null'):null;
  },
  setCurrentUser(user: User | null): void {
    sessionStorage.setItem(KEYS.CURRENT_USER,JSON.stringify(user));
  },

  // SERVICES
  // CART
  getCart(): CartItem[] {
    return getStoredItem<CartItem[]>(KEYS.CART, []);
  },
  saveCart(cart: CartItem[]): void {
    setStoredItem(KEYS.CART, cart);
  },
  clearCart(): void {
    setStoredItem(KEYS.CART, []);
  },


};
