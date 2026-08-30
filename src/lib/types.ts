import type { MenuItem } from './data';

export type OrderType = 'dine-in' | 'takeaway';
export type PaymentMethod =
  | 'gopay'
  | 'qris'
  | 'bca_va'
  | 'bni_va'
  | 'bri_va'
  | 'mandiri_va'
  | 'shopeepay'
  | 'credit_card'
  | 'other_va'
  | 'cash';

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'settlement'
  | 'expire'
  | 'deny'
  | 'cancel';

export type KitchenStatus =
  | 'queued'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'completed';

/** Kasir pipeline after Midtrans settlement */
export type CashierStatus =
  | 'paid'
  | 'sent'
  | 'ready'
  | 'served'
  | 'completed'
  | 'void';

export type Station = 'kitchen' | 'bar';
export type LineTicketStatus = 'queued' | 'preparing' | 'ready' | 'bumped';

export interface CartLine {
  item: MenuItem;
  qty: number;
  note?: string;
  station?: Station;
  ticketStatus?: LineTicketStatus;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
}

export interface PlacedOrder {
  id: string;
  midtransOrderId: string;
  lines: CartLine[];
  customer: CustomerInfo;
  tableCode: string | null;
  orderType: OrderType;
  subtotal: number;
  serviceFee: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  kitchenStatus: KitchenStatus;
  cashierStatus: CashierStatus;
  createdAt: string;
  paidAt?: string;
  sentAt?: string;
  readyAt?: string;
  servedAt?: string;
  etaMinutes: number;
  notes?: string;
  source: 'qr' | 'pos' | 'demo';
  voidReason?: string;
}

export const SERVICE_RATE = 0.05;
export const TAX_RATE = 0.1;

export function calcFees(subtotal: number) {
  const serviceFee = Math.round(subtotal * SERVICE_RATE);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + serviceFee + tax;
  return { subtotal, serviceFee, tax, total };
}

export function genOrderId() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `TO-${n}`;
}

export function genMidtransId() {
  const ts = Date.now().toString(36).toUpperCase();
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TONE-${ts}-${r}`;
}

export function stationForCategory(
  category: MenuItem['category']
): Station {
  return category === 'coffee' || category === 'drinks' ? 'bar' : 'kitchen';
}

export function enrichLines(lines: CartLine[]): CartLine[] {
  return lines.map((l) => ({
    ...l,
    station: l.station ?? stationForCategory(l.item.category),
    ticketStatus: l.ticketStatus ?? 'queued',
  }));
}

export function deriveKitchenStatus(lines: CartLine[]): KitchenStatus {
  if (!lines.length) return 'completed';
  const statuses = lines.map((l) => l.ticketStatus ?? 'queued');
  if (statuses.every((s) => s === 'bumped' || s === 'ready')) {
    // all ready or already bumped to pass
    if (statuses.every((s) => s === 'bumped')) return 'served';
    return 'ready';
  }
  if (statuses.some((s) => s === 'preparing' || s === 'ready' || s === 'bumped')) {
    return 'preparing';
  }
  return 'queued';
}

export const paymentMethodMeta: Record<
  PaymentMethod,
  { label: string; group: string; badge?: string; color: string }
> = {
  gopay: { label: 'GoPay', group: 'E-Wallet', badge: 'Instant', color: '#00AED6' },
  qris: { label: 'QRIS', group: 'E-Wallet', badge: 'Semua e-wallet', color: '#4C1D95' },
  shopeepay: { label: 'ShopeePay', group: 'E-Wallet', color: '#EE4D2D' },
  bca_va: { label: 'BCA Virtual Account', group: 'Bank Transfer', color: '#0056A4' },
  bni_va: { label: 'BNI Virtual Account', group: 'Bank Transfer', color: '#F15A22' },
  bri_va: { label: 'BRI Virtual Account', group: 'Bank Transfer', color: '#003D79' },
  mandiri_va: {
    label: 'Mandiri Virtual Account',
    group: 'Bank Transfer',
    color: '#003D79',
  },
  other_va: { label: 'Bank Lain (VA)', group: 'Bank Transfer', color: '#1a1f4a' },
  credit_card: {
    label: 'Kartu Kredit / Debit',
    group: 'Kartu',
    badge: 'Visa · MC · JCB',
    color: '#1a1f4a',
  },
  cash: { label: 'Tunai (Kasir)', group: 'Kasir', badge: 'POS', color: '#1fad6b' },
};

export const TABLES = ['A1', 'A3', 'A7', 'B2', 'B5', 'C1', 'C4', 'D5', 'Patio-1'];
