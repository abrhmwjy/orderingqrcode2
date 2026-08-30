import { menuItems } from './data';
import {
  calcFees,
  enrichLines,
  type PlacedOrder,
} from './types';

function item(id: string) {
  return menuItems.find((m) => m.id === id)!;
}

function ago(mins: number) {
  return new Date(Date.now() - mins * 60_000).toISOString();
}

export function buildSeedOrders(): PlacedOrder[] {
  const o1Lines = enrichLines([
    { item: item('omurice'), qty: 1, note: 'Extra demi-glace' },
    { item: item('latte'), qty: 2 },
  ]);
  o1Lines[0].ticketStatus = 'preparing';
  o1Lines[1].ticketStatus = 'preparing';
  const o1Fees = calcFees(o1Lines.reduce((s, l) => s + l.item.price * l.qty, 0));

  const o2Lines = enrichLines([
    { item: item('butterscotch'), qty: 1 },
    { item: item('croissant'), qty: 1 },
  ]);
  o2Lines.forEach((l) => (l.ticketStatus = 'queued'));
  const o2Fees = calcFees(o2Lines.reduce((s, l) => s + l.item.price * l.qty, 0));

  const o3Lines = enrichLines([
    { item: item('matcha'), qty: 1 },
    { item: item('cake'), qty: 1 },
  ]);
  o3Lines.forEach((l) => (l.ticketStatus = 'ready'));
  const o3Fees = calcFees(o3Lines.reduce((s, l) => s + l.item.price * l.qty, 0));

  const o4Lines = enrichLines([{ item: item('avocado'), qty: 1 }]);
  o4Lines[0].ticketStatus = 'bumped';
  const o4Fees = calcFees(o4Lines.reduce((s, l) => s + l.item.price * l.qty, 0));

  return [
    {
      id: 'TO-2841',
      midtransOrderId: 'TONE-DEMO-2841',
      lines: o1Lines,
      customer: { name: 'Alya Putri', phone: '081234567890', email: 'alya@mail.com' },
      tableCode: 'A7',
      orderType: 'dine-in',
      ...o1Fees,
      paymentMethod: 'gopay',
      paymentStatus: 'settlement',
      kitchenStatus: 'preparing',
      cashierStatus: 'sent',
      createdAt: ago(12),
      paidAt: ago(11),
      sentAt: ago(10),
      etaMinutes: 18,
      source: 'demo',
      notes: 'Allergy: no peanut',
    },
    {
      id: 'TO-2836',
      midtransOrderId: 'TONE-DEMO-2836',
      lines: o2Lines,
      customer: { name: 'Raka Wijaya', phone: '081298765432', email: '' },
      tableCode: 'B2',
      orderType: 'dine-in',
      ...o2Fees,
      paymentMethod: 'qris',
      paymentStatus: 'settlement',
      kitchenStatus: 'queued',
      cashierStatus: 'paid',
      createdAt: ago(4),
      paidAt: ago(3),
      etaMinutes: 8,
      source: 'demo',
    },
    {
      id: 'TO-2820',
      midtransOrderId: 'TONE-DEMO-2820',
      lines: o3Lines,
      customer: { name: 'Sinta Dewi', phone: '082112223333', email: 'sinta@mail.com' },
      tableCode: null,
      orderType: 'takeaway',
      ...o3Fees,
      paymentMethod: 'bca_va',
      paymentStatus: 'settlement',
      kitchenStatus: 'ready',
      cashierStatus: 'ready',
      createdAt: ago(22),
      paidAt: ago(20),
      sentAt: ago(19),
      readyAt: ago(2),
      etaMinutes: 10,
      source: 'demo',
    },
    {
      id: 'TO-2811',
      midtransOrderId: 'TONE-DEMO-2811',
      lines: o4Lines,
      customer: { name: 'Walk-in', phone: '080000000000', email: '' },
      tableCode: 'C1',
      orderType: 'dine-in',
      ...o4Fees,
      paymentMethod: 'cash',
      paymentStatus: 'settlement',
      kitchenStatus: 'served',
      cashierStatus: 'served',
      createdAt: ago(45),
      paidAt: ago(44),
      sentAt: ago(43),
      readyAt: ago(30),
      servedAt: ago(28),
      etaMinutes: 12,
      source: 'demo',
    },
  ];
}
