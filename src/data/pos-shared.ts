export type OrderMode = 'dine_in' | 'pickup' | 'delivery';
export type OrderStatus = 'pending_accept' | 'accepted_kot' | 'served' | 'settled' | 'rejected';
export type TaxMode = 'inclusive' | 'exclusive_5';
export type PaymentMethod = 'UPI' | 'Cash' | 'Card';

export type NapoliCartItem = {
  key: string;
  name: string;
  detail?: string;
  price: number;
  qty: number;
};

export type TableConfig = {
  tableNo: number;
  token: string;
  label: string;
  seats: number;
};

export type TableSession = {
  sessionId: string;
  tableNo: number;
  openedAt: string;
  expiresAt: string;
  guestName?: string;
};

export type PosOrder = {
  id: string;
  billNo: string;
  createdAt: string;
  mode: OrderMode;
  tableNo?: number;
  tableSessionId?: string;
  customerName: string;
  customerPhone?: string;
  pickupOtpVerified?: boolean;
  deliveryAddress?: string;
  items: NapoliCartItem[];
  subtotal: number;
  cgst: number;
  sgst: number;
  roundOff: number;
  grandTotal: number;
  status: OrderStatus;
  taxMode?: TaxMode;
  note?: string;
  kotPrintedAt?: string;
  settledAt?: string;
  paymentMethod?: PaymentMethod;
};

export type PosSettings = {
  dineInEnabled: boolean;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  requirePickupOtp: boolean;
  requireAdminOpenTable: boolean;
  taxMode: TaxMode;
  upiId: string;
  shopPhone: string;
};

export type PosState = {
  nextSeq: number;
  orders: PosOrder[];
  activeTables: Record<number, TableSession>;
  revokedSessions: string[];
  settings: PosSettings;
};

export type CustomerSessionCheck =
  | { kind: 'none' }
  | { kind: 'active'; session: TableSession; table: TableConfig }
  | { kind: 'expired'; tableNo: number; reason: 'settled' | 'timed_out' | 'table_closed' }
  | { kind: 'invalid_token' };

export const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

export const TABLE_CONFIGS: TableConfig[] = [
  { tableNo: 1, token: 'nc-9f4k2x', label: 'Table 1 · Window', seats: 2 },
  { tableNo: 2, token: 'nc-3p8m7q', label: 'Table 2 · Patio', seats: 4 },
  { tableNo: 3, token: 'nc-6v2w5z', label: 'Table 3 · Patio', seats: 4 },
  { tableNo: 4, token: 'nc-4k9n1c', label: 'Table 4 · Oven View', seats: 4 },
  { tableNo: 5, token: 'nc-8r3t6y', label: 'Table 5 · Center', seats: 4 },
  { tableNo: 6, token: 'nc-2j5h9b', label: 'Table 6 · Lounge', seats: 6 },
  { tableNo: 7, token: 'nc-7d4s3f', label: 'Table 7 · Corner', seats: 2 },
  { tableNo: 8, token: 'nc-5m1g8v', label: 'Table 8 · Family', seats: 6 },
];

export const DEFAULT_POS_SETTINGS: PosSettings = {
  dineInEnabled: true,
  pickupEnabled: true,
  deliveryEnabled: false,
  requirePickupOtp: true,
  requireAdminOpenTable: false,
  taxMode: 'inclusive',
  upiId: 'napolicrusto.virar@okaxis',
  shopPhone: '+91 98200 45120',
};

export function computeTaxBreakdown(items: NapoliCartItem[], taxMode: TaxMode = 'inclusive') {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
  if (taxMode === 'inclusive') {
    return { subtotal, cgst: 0, sgst: 0, roundOff: 0, grandTotal: subtotal };
  }
  const cgst = Math.round(subtotal * 0.025 * 100) / 100;
  const sgst = Math.round(subtotal * 0.025 * 100) / 100;
  const rawTotal = subtotal + cgst + sgst;
  const grandTotal = Math.round(rawTotal);
  const roundOff = Math.round((grandTotal - rawTotal) * 100) / 100;
  return { subtotal, cgst, sgst, roundOff, grandTotal };
}

export function buildOrderPayload(input: {
  seq: number;
  mode: OrderMode;
  tableNo?: number;
  tableSessionId?: string;
  customerName: string;
  customerPhone?: string;
  pickupOtpVerified?: boolean;
  deliveryAddress?: string;
  items: NapoliCartItem[];
  status: OrderStatus;
  taxMode?: TaxMode;
  note?: string;
  createdAt?: string;
  kotPrintedAt?: string;
}): PosOrder {
  const taxMode = input.taxMode || 'inclusive';
  const taxes = computeTaxBreakdown(input.items, taxMode);
  return {
    id: `ORD-${input.seq}`,
    billNo: `NC-2026-0${input.seq}`,
    createdAt: input.createdAt || new Date().toISOString(),
    mode: input.mode,
    tableNo: input.tableNo,
    tableSessionId: input.tableSessionId,
    customerName: input.customerName.trim() || 'Walk-in Guest',
    customerPhone: input.customerPhone?.trim() || undefined,
    pickupOtpVerified: input.pickupOtpVerified,
    deliveryAddress: input.deliveryAddress?.trim() || undefined,
    items: input.items.map((item) => ({ ...item })),
    ...taxes,
    status: input.status,
    taxMode,
    note: input.note?.trim() || undefined,
    kotPrintedAt: input.kotPrintedAt,
  };
}

export function mergeCartItems(existing: NapoliCartItem[], incoming: NapoliCartItem[]): NapoliCartItem[] {
  const mergedMap = new Map<string, NapoliCartItem>();
  [...existing, ...incoming].forEach((item) => {
    const k = `${item.key}::${item.detail || ''}`;
    const prev = mergedMap.get(k);
    if (prev) {
      prev.qty += item.qty;
    } else {
      mergedMap.set(k, { ...item });
    }
  });
  return Array.from(mergedMap.values());
}

export function buildConsolidatedTableBill(
  orders: PosOrder[],
  tableNo: number,
  taxMode: TaxMode = 'inclusive',
): PosOrder | null {
  const tableOrders = orders.filter(
    (o) =>
      o.mode === 'dine_in' &&
      o.tableNo === tableNo &&
      (o.status === 'accepted_kot' || o.status === 'served' || o.status === 'pending_accept'),
  );
  if (tableOrders.length === 0) return null;

  const mergedItems = tableOrders.reduce<NapoliCartItem[]>(
    (acc, order) => mergeCartItems(acc, order.items),
    [],
  );
  const taxes = computeTaxBreakdown(mergedItems, taxMode);
  const primary = tableOrders[0];
  return {
    id: tableOrders.map((o) => o.id).join('+'),
    billNo: primary.billNo,
    createdAt: primary.createdAt,
    mode: 'dine_in',
    tableNo,
    customerName: primary.customerName,
    items: mergedItems,
    ...taxes,
    status: primary.status,
    taxMode,
  };
}
