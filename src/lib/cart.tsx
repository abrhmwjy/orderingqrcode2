import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { menuItems, type MenuItem } from './data';
import { buildSeedOrders } from './seedOrders';
import {
  calcFees,
  deriveKitchenStatus,
  enrichLines,
  genMidtransId,
  genOrderId,
  type CartLine,
  type CashierStatus,
  type CustomerInfo,
  type KitchenStatus,
  type LineTicketStatus,
  type OrderType,
  type PaymentMethod,
  type PlacedOrder,
  type Station,
} from './types';

function findItem(id: string): MenuItem {
  return menuItems.find((m) => m.id === id)!;
}

type FlowStep = 'idle' | 'cart' | 'checkout' | 'payment' | 'success';

const STORAGE_KEY = 'tone-ops-orders-v1';

function loadOrders(): PlacedOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlacedOrder[];
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {
    /* ignore */
  }
  return buildSeedOrders();
}

interface CartContextValue {
  lines: CartLine[];
  tableCode: string | null;
  setTableCode: (code: string | null) => void;
  orderType: OrderType;
  setOrderType: (t: OrderType) => void;
  orderNotes: string;
  setOrderNotes: (n: string) => void;
  customer: CustomerInfo;
  setCustomer: (c: CustomerInfo) => void;
  addItem: (item: MenuItem, qty?: number) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  updateLineNote: (id: string, note: string) => void;
  clear: () => void;
  subtotal: number;
  serviceFee: number;
  tax: number;
  total: number;
  count: number;
  etaMinutes: number;
  flow: FlowStep;
  openCart: () => void;
  closeFlow: () => void;
  goCheckout: () => void;
  goPayment: () => void;
  backToCart: () => void;
  backToCheckout: () => void;
  completePayment: (method: PaymentMethod) => PlacedOrder;
  /** Kasir walk-in POS — bayar langsung (cash/midtrans) */
  createPosOrder: (payload: {
    lines: CartLine[];
    customer: CustomerInfo;
    tableCode: string | null;
    orderType: OrderType;
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => PlacedOrder;
  lastOrder: PlacedOrder | null;
  orders: PlacedOrder[];
  updateKitchenStatus: (id: string, status: KitchenStatus) => void;
  /** Kasir: kirim pesanan berbayar ke kitchen/bar */
  sendToStations: (id: string) => void;
  /** Kitchen/Bar: update satu line ticket */
  bumpLine: (
    orderId: string,
    itemId: string,
    status: LineTicketStatus
  ) => void;
  /** Kasir: tandai disajikan / selesai */
  setCashierStatus: (id: string, status: CashierStatus) => void;
  voidOrder: (id: string, reason?: string) => void;
  resetDemoData: () => void;
  stationOrders: (station: Station) => PlacedOrder[];
  qrOpen: boolean;
  setQrOpen: (open: boolean) => void;
  trackOpen: boolean;
  setTrackOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  selectedPayment: PaymentMethod;
  setSelectedPayment: (m: PaymentMethod) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const defaultCustomer: CustomerInfo = {
  name: '',
  phone: '',
  email: '',
};

function syncOrderDerived(order: PlacedOrder): PlacedOrder {
  const kitchenStatus = deriveKitchenStatus(order.lines);
  if (order.cashierStatus === 'void' || order.cashierStatus === 'completed') {
    return { ...order, kitchenStatus };
  }
  let cashierStatus: CashierStatus = order.cashierStatus;
  if (
    kitchenStatus === 'ready' &&
    (order.cashierStatus === 'sent' || order.cashierStatus === 'paid')
  ) {
    cashierStatus = 'ready';
  } else if (
    kitchenStatus === 'served' &&
    order.cashierStatus !== 'served'
  ) {
    cashierStatus = 'served';
  }
  return {
    ...order,
    kitchenStatus,
    cashierStatus,
    readyAt:
      kitchenStatus === 'ready' && !order.readyAt
        ? new Date().toISOString()
        : order.readyAt,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([
    { item: findItem('omurice'), qty: 1 },
    { item: findItem('butterscotch'), qty: 1 },
    { item: findItem('latte'), qty: 1 },
  ]);
  const [tableCode, setTableCode] = useState<string | null>(null);
  const [orderType, setOrderType] = useState<OrderType>('dine-in');
  const [orderNotes, setOrderNotes] = useState('');
  const [customer, setCustomer] = useState<CustomerInfo>(defaultCustomer);
  const [flow, setFlow] = useState<FlowStep>('idle');
  const [qrOpen, setQrOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [orders, setOrders] = useState<PlacedOrder[]>(() => loadOrders());
  const [lastOrder, setLastOrder] = useState<PlacedOrder | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] =
    useState<PaymentMethod>('gopay');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch {
      /* quota */
    }
  }, [orders]);

  // cross-tab sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setOrders(JSON.parse(e.newValue));
        } catch {
          /* */
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  }, []);

  const patchOrder = useCallback((id: string, fn: (o: PlacedOrder) => PlacedOrder) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? syncOrderDerived(fn(o)) : o))
    );
    setLastOrder((prev) =>
      prev && prev.id === id ? syncOrderDerived(fn(prev)) : prev
    );
  }, []);

  const addItem = useCallback(
    (item: MenuItem, qty = 1) => {
      setLines((prev) => {
        const existing = prev.find((l) => l.item.id === item.id);
        if (existing) {
          return prev.map((l) =>
            l.item.id === item.id ? { ...l, qty: l.qty + qty } : l
          );
        }
        return [...prev, { item, qty }];
      });
      setFlow('cart');
      showToast(`${item.name} ditambahkan`);
    },
    [showToast]
  );

  const removeItem = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.item.id !== id));
  }, []);

  const updateQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) {
      setLines((prev) => prev.filter((l) => l.item.id !== id));
      return;
    }
    setLines((prev) => prev.map((l) => (l.item.id === id ? { ...l, qty } : l)));
  }, []);

  const updateLineNote = useCallback((id: string, note: string) => {
    setLines((prev) =>
      prev.map((l) => (l.item.id === id ? { ...l, note } : l))
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.item.price * l.qty, 0),
    [lines]
  );
  const { serviceFee, tax, total } = useMemo(
    () => calcFees(subtotal),
    [subtotal]
  );
  const count = useMemo(
    () => lines.reduce((sum, l) => sum + l.qty, 0),
    [lines]
  );
  const etaMinutes = useMemo(() => {
    if (!lines.length) return 0;
    return Math.max(...lines.map((l) => l.item.prepMinutes)) + 3;
  }, [lines]);

  const openCart = useCallback(() => setFlow('cart'), []);
  const closeFlow = useCallback(() => setFlow('idle'), []);
  const goCheckout = useCallback(() => {
    if (!lines.length) return;
    setFlow('checkout');
  }, [lines.length]);
  const goPayment = useCallback(() => setFlow('payment'), []);
  const backToCart = useCallback(() => setFlow('cart'), []);
  const backToCheckout = useCallback(() => setFlow('checkout'), []);

  const buildOrder = useCallback(
    (opts: {
      lines: CartLine[];
      customer: CustomerInfo;
      tableCode: string | null;
      orderType: OrderType;
      method: PaymentMethod;
      notes?: string;
      source: PlacedOrder['source'];
      autoSend?: boolean;
    }): PlacedOrder => {
      const enriched = enrichLines(opts.lines.map((l) => ({ ...l })));
      const sub = enriched.reduce((s, l) => s + l.item.price * l.qty, 0);
      const fees = calcFees(sub);
      const eta =
        Math.max(...enriched.map((l) => l.item.prepMinutes), 5) + 3;
      const now = new Date().toISOString();
      const autoSend = opts.autoSend ?? true;
      if (autoSend) {
        enriched.forEach((l) => {
          l.ticketStatus = 'queued';
        });
      }
      return {
        id: genOrderId(),
        midtransOrderId:
          opts.method === 'cash' ? `CASH-${Date.now()}` : genMidtransId(),
        lines: enriched,
        customer: { ...opts.customer },
        tableCode: opts.orderType === 'dine-in' ? opts.tableCode : null,
        orderType: opts.orderType,
        ...fees,
        paymentMethod: opts.method,
        paymentStatus: 'settlement',
        kitchenStatus: autoSend ? 'queued' : 'queued',
        cashierStatus: autoSend ? 'sent' : 'paid',
        createdAt: now,
        paidAt: now,
        sentAt: autoSend ? now : undefined,
        etaMinutes: eta,
        notes: opts.notes,
        source: opts.source,
      };
    },
    []
  );

  const completePayment = useCallback(
    (method: PaymentMethod) => {
      // After Midtrans settlement → kasir receives as "paid", then can send
      // For smooth cafe ops we auto-send to stations (kasir still sees it)
      const order = buildOrder({
        lines,
        customer,
        tableCode,
        orderType,
        method,
        notes: orderNotes || undefined,
        source: 'qr',
        autoSend: true,
      });
      setOrders((prev) => [order, ...prev]);
      setLastOrder(order);
      setLines([]);
      setOrderNotes('');
      setFlow('success');
      showToast(`Pembayaran OK · ${order.id} ke dapur/bar`);
      return order;
    },
    [
      buildOrder,
      lines,
      customer,
      tableCode,
      orderType,
      orderNotes,
      showToast,
    ]
  );

  const createPosOrder = useCallback(
    (payload: {
      lines: CartLine[];
      customer: CustomerInfo;
      tableCode: string | null;
      orderType: OrderType;
      paymentMethod: PaymentMethod;
      notes?: string;
    }) => {
      const order = buildOrder({
        ...payload,
        method: payload.paymentMethod,
        source: 'pos',
        autoSend: true,
      });
      setOrders((prev) => [order, ...prev]);
      setLastOrder(order);
      showToast(`POS ${order.id} tercatat & dikirim`);
      return order;
    },
    [buildOrder, showToast]
  );

  const updateKitchenStatus = useCallback(
    (id: string, status: KitchenStatus) => {
      patchOrder(id, (o) => {
        const lines: CartLine[] = o.lines.map((l) => {
          if (status === 'preparing') {
            const ticketStatus: LineTicketStatus =
              l.ticketStatus === 'queued' ? 'preparing' : (l.ticketStatus ?? 'queued');
            return { ...l, ticketStatus };
          }
          if (status === 'ready') {
            const ticketStatus: LineTicketStatus =
              l.ticketStatus === 'bumped' ? 'bumped' : 'ready';
            return { ...l, ticketStatus };
          }
          if (status === 'served' || status === 'completed') {
            return { ...l, ticketStatus: 'bumped' as LineTicketStatus };
          }
          return l;
        });
        const cashierStatus: CashierStatus =
          status === 'completed'
            ? 'completed'
            : status === 'served'
              ? 'served'
              : o.cashierStatus;
        return {
          ...o,
          lines,
          kitchenStatus: status,
          cashierStatus,
          servedAt:
            status === 'served' || status === 'completed'
              ? new Date().toISOString()
              : o.servedAt,
        };
      });
    },
    [patchOrder]
  );

  const sendToStations = useCallback(
    (id: string) => {
      patchOrder(id, (o) => ({
        ...o,
        cashierStatus: 'sent',
        kitchenStatus: 'queued',
        sentAt: new Date().toISOString(),
        lines: o.lines.map((l) => ({
          ...l,
          ticketStatus: 'queued' as const,
        })),
      }));
      showToast(`${id} dikirim ke kitchen & bar`);
    },
    [patchOrder, showToast]
  );

  const bumpLine = useCallback(
    (orderId: string, itemId: string, status: LineTicketStatus) => {
      patchOrder(orderId, (o) => ({
        ...o,
        lines: o.lines.map((l) =>
          l.item.id === itemId ? { ...l, ticketStatus: status } : l
        ),
        cashierStatus: o.cashierStatus === 'paid' ? 'sent' : o.cashierStatus,
        sentAt: o.sentAt ?? new Date().toISOString(),
      }));
    },
    [patchOrder]
  );

  const setCashierStatus = useCallback(
    (id: string, status: CashierStatus) => {
      patchOrder(id, (o) => {
        const next: PlacedOrder = { ...o, cashierStatus: status };
        if (status === 'served' || status === 'completed') {
          next.kitchenStatus = status === 'completed' ? 'completed' : 'served';
          next.servedAt = new Date().toISOString();
          next.lines = o.lines.map((l) => ({
            ...l,
            ticketStatus: 'bumped',
          }));
        }
        return next;
      });
      showToast(
        status === 'served'
          ? `${id} disajikan`
          : status === 'completed'
            ? `${id} selesai`
            : `Status ${id}: ${status}`
      );
    },
    [patchOrder, showToast]
  );

  const voidOrder = useCallback(
    (id: string, reason?: string) => {
      patchOrder(id, (o) => ({
        ...o,
        cashierStatus: 'void',
        paymentStatus: 'cancel',
        voidReason: reason || 'Dibatalkan kasir',
      }));
      showToast(`${id} dibatalkan`);
    },
    [patchOrder, showToast]
  );

  const resetDemoData = useCallback(() => {
    const seed = buildSeedOrders();
    setOrders(seed);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    showToast('Data demo direset');
  }, [showToast]);

  const stationOrders = useCallback(
    (station: Station) =>
      orders.filter(
        (o) =>
          o.paymentStatus === 'settlement' &&
          o.cashierStatus !== 'void' &&
          o.cashierStatus !== 'completed' &&
          (o.cashierStatus === 'sent' ||
            o.cashierStatus === 'ready' ||
            o.cashierStatus === 'served' ||
            o.cashierStatus === 'paid') &&
          o.lines.some((l) => (l.station ?? 'kitchen') === station) &&
          o.kitchenStatus !== 'completed'
      ),
    [orders]
  );

  const value = useMemo(
    () => ({
      lines,
      tableCode,
      setTableCode,
      orderType,
      setOrderType,
      orderNotes,
      setOrderNotes,
      customer,
      setCustomer,
      addItem,
      removeItem,
      updateQty,
      updateLineNote,
      clear,
      subtotal,
      serviceFee,
      tax,
      total,
      count,
      etaMinutes,
      flow,
      openCart,
      closeFlow,
      goCheckout,
      goPayment,
      backToCart,
      backToCheckout,
      completePayment,
      createPosOrder,
      lastOrder,
      orders,
      updateKitchenStatus,
      sendToStations,
      bumpLine,
      setCashierStatus,
      voidOrder,
      resetDemoData,
      stationOrders,
      qrOpen,
      setQrOpen,
      trackOpen,
      setTrackOpen,
      toast,
      showToast,
      selectedPayment,
      setSelectedPayment,
    }),
    [
      lines,
      tableCode,
      orderType,
      orderNotes,
      customer,
      addItem,
      removeItem,
      updateQty,
      updateLineNote,
      clear,
      subtotal,
      serviceFee,
      tax,
      total,
      count,
      etaMinutes,
      flow,
      openCart,
      closeFlow,
      goCheckout,
      goPayment,
      backToCart,
      backToCheckout,
      completePayment,
      createPosOrder,
      lastOrder,
      orders,
      updateKitchenStatus,
      sendToStations,
      bumpLine,
      setCashierStatus,
      voidOrder,
      resetDemoData,
      stationOrders,
      qrOpen,
      trackOpen,
      toast,
      showToast,
      selectedPayment,
    ]
  );

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
