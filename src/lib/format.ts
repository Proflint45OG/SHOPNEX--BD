import { BD_Division, DeliveryZone } from '../types';

export function formatBDT(amount: number): string {
  const rounded = Math.round(amount);
  return `৳${rounded.toLocaleString('en-IN')}`;
}

export function getDiscountPercent(price: number, originalPrice: number): number {
  if (originalPrice <= price || originalPrice <= 0) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function buildVariantKey(productId: string, color: string, size: string): string {
  const raw = `${productId}__${color}__${size}`;
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 120);
}

export const BD_DIVISIONS: BD_Division[] = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh',
];

export const DELIVERY_FEES: Record<DeliveryZone, number> = {
  'Inside Dhaka': 70,
  'Dhaka Suburbs': 110,
  'Outside Dhaka': 130,
};

export const FREE_DELIVERY_THRESHOLD = 5000;

export function calculateShipping(zone: DeliveryZone, subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (zone === 'Inside Dhaka' && subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return DELIVERY_FEES[zone];
}

export interface PromoResult {
  valid: boolean;
  code: string;
  discount: number;
  message: string;
}

export function applyPromoCode(rawCode: string, subtotal: number): PromoResult {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, code: '', discount: 0, message: 'Enter a promo code to apply.' };
  }
  if (code === 'SHOPNEX10') {
    const discount = Math.min(Math.round(subtotal * 0.1), 3500);
    return { valid: true, code, discount, message: '10% off applied (up to ৳3,500).' };
  }
  if (code === 'DHAKA200') {
    if (subtotal < 1500) {
      return { valid: false, code, discount: 0, message: 'Minimum order ৳1,500 required for DHAKA200.' };
    }
    return { valid: true, code, discount: 200, message: '৳200 instant discount applied.' };
  }
  if (code === 'FLASH500') {
    if (subtotal < 5000) {
      return { valid: false, code, discount: 0, message: 'Minimum order ৳5,000 required for FLASH500.' };
    }
    return { valid: true, code, discount: 500, message: '৳500 flash voucher applied.' };
  }
  return { valid: false, code, discount: 0, message: 'Invalid promo code. Try SHOPNEX10, DHAKA200, or FLASH500.' };
}

export function generateOrderNumber(): string {
  const ts = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.floor(100 + Math.random() * 900);
  return `SNX-${ts}${rand}`;
}

export function formatShortDate(ms: number): string {
  return new Date(ms).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function validateBDPhone(phone: string): boolean {
  const clean = phone.replace(/[\s\-()]/g, '');
  return /^(\+?880|0)1[3-9]\d{8}$/.test(clean);
}
