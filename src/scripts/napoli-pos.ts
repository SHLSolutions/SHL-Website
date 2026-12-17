import type { NapoliCartItem } from './napoli-cart';

export type OrderMode = 'dine_in' | 'pickup' | 'delivery';
export type OrderStatus = 'pending_accept' | 'accepted_kot' | 'served' | 'settled' | 'rejected';
export type TaxMode = 'inclusive' | 'exclusive_5';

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
  note?: string;
  kotPrintedAt?: string;
  settledAt?: string;
  paymentMethod?: 'UPI' | 'Cash' | 'Card';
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

const POS_STATE_KEY = 'napoli-crusto-pos-v2';
const CUSTOMER_SESSION_KEY = 'napoli-crusto-table-sess-v1';
const SESSION_COOKIE_NAME = 'nc_table_sess';
const CHANNEL_NAME = 'napoli-pos-channel';
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

const DEFAULT_SETTINGS: PosSettings = {
  dineInEnabled: true,
  pickupEnabled: true,
  deliveryEnabled: false,
  requirePickupOtp: true,
  requireAdminOpenTable: false,
  taxMode: 'inclusive',
  upiId: 'napolicrusto.virar@okaxis',
  shopPhone: '+91 98200 45120',
};

function createDefaultState(): PosState {
  const now = Date.now();
  const seededOrders: PosOrder[] = [
    buildOrderPayload({
      seq: 101,
      mode: 'dine_in',
      tableNo: 2,
      tableSessionId: 'sess_seed_t2',
      customerName: 'Aarav & Friends',
      items: [
        { key: 'margherita-dop', name: 'Margherita DOP', price: 395, qty: 1 },
        { key: 'truffle-funghi', name: 'Truffle Wild Funghi', price: 545, qty: 1 },
        { key: 'blood-orange-spritz', name: 'Blood Orange Spritz', price: 185, qty: 2 },
      ],
      status: 'accepted_kot',
      taxMode: 'inclusive',
      createdAt: new Date(now - 18 * 60 * 1000).toISOString(),
      kotPrintedAt: new Date(now - 17 * 60 * 1000).toISOString(),
    }),
  ];

  return {
    nextSeq: 102,
    orders: seededOrders,
    activeTables: {
      2: {
        sessionId: 'sess_seed_t2',
        tableNo: 2,
        openedAt: new Date(now - 20 * 60 * 1000).toISOString(),
        expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
        guestName: 'Aarav & Friends',
      },
    },
    revokedSessions: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function computeTaxBreakdown(items: NapoliCartItem[], taxMode: TaxMode = 'inclusive') {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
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

function buildOrderPayload(input: {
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
  const taxes = computeTaxBreakdown(input.items, input.taxMode || 'inclusive');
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
    note: input.note?.trim() || undefined,
    kotPrintedAt: input.kotPrintedAt,
  };
}

export function loadPosState(): PosState {
  try {
    const raw = localStorage.getItem(POS_STATE_KEY);
    if (!raw) {
      const initial = createDefaultState();
      savePosState(initial, false);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<PosState>;
    return {
      nextSeq: typeof parsed.nextSeq === 'number' ? parsed.nextSeq : 102,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      activeTables: parsed.activeTables && typeof parsed.activeTables === 'object' ? parsed.activeTables : {},
      revokedSessions: Array.isArray(parsed.revokedSessions) ? parsed.revokedSessions : [],
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
    };
  } catch {
    return createDefaultState();
  }
}

export function savePosState(state: PosState, notify = true, eventType: 'NEW_ORDER' | 'STATE_UPDATED' = 'STATE_UPDATED', orderId?: string) {
  try {
    localStorage.setItem(POS_STATE_KEY, JSON.stringify(state));
    if (notify && typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type: eventType, orderId, ts: Date.now() });
      ch.close();
    }
  } catch {
    // ignore storage quota / private mode issues
  }
}

export function subscribePosEvents(onChange: (event?: { type: string; orderId?: string }) => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === POS_STATE_KEY || e.key === CUSTOMER_SESSION_KEY) {
      onChange({ type: 'STORAGE_SYNC' });
    }
  };
  window.addEventListener('storage', onStorage);

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.addEventListener('message', (ev) => {
      onChange(ev.data);
    });
  }

  return () => {
    window.removeEventListener('storage', onStorage);
    channel?.close();
  };
}

function readStoredCustomerSession(): TableSession | null {
  try {
    const raw = localStorage.getItem(CUSTOMER_SESSION_KEY);
    if (raw) return JSON.parse(raw) as TableSession;
  } catch {
    // fallback to cookie below
  }
  const match = document.cookie.match(new RegExp(`(?:^|; )${SESSION_COOKIE_NAME}=([^;]*)`));
  if (!match) return null;
  try {
    return JSON.parse(decodeURIComponent(match[1])) as TableSession;
  } catch {
    return null;
  }
}

function writeCustomerSession(session: TableSession | null) {
  try {
    if (session) {
      localStorage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
      document.cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(JSON.stringify(session))}; Max-Age=7200; Path=/; SameSite=Lax`;
    } else {
      localStorage.removeItem(CUSTOMER_SESSION_KEY);
      document.cookie = `${SESSION_COOKIE_NAME}=; Max-Age=0; Path=/; SameSite=Lax`;
    }
  } catch {
    // ignore
  }
}

/**
 * Validates any `?t=<opaque-token>` in the URL, issues or attaches a short-lived
 * TableSession, and immediately strips `?t=...` so bookmarking `/menu` stays table-free.
 */
export function resolveCustomerTableSession(): CustomerSessionCheck {
  const url = new URL(window.location.href);
  const tokenParam = url.searchParams.get('t');
  const pos = loadPosState();

  if (tokenParam) {
    url.searchParams.delete('t');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);

    const table = TABLE_CONFIGS.find((t) => t.token === tokenParam);
    if (!table) {
      return { kind: 'invalid_token' };
    }

    const existingActive = pos.activeTables[table.tableNo];
    if (pos.settings.requireAdminOpenTable && !existingActive) {
      return { kind: 'expired', tableNo: table.tableNo, reason: 'table_closed' };
    }

    const now = Date.now();
    const session: TableSession =
      existingActive && new Date(existingActive.expiresAt).getTime() > now
        ? existingActive
        : {
            sessionId: `sess_${table.tableNo}_${Math.random().toString(36).slice(2, 8)}`,
            tableNo: table.tableNo,
            openedAt: new Date(now).toISOString(),
            expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
          };

    if (!existingActive) {
      pos.activeTables[table.tableNo] = session;
      savePosState(pos, true, 'STATE_UPDATED');
    }
    writeCustomerSession(session);
    return { kind: 'active', session, table };
  }

  const saved = readStoredCustomerSession();
  if (!saved) return { kind: 'none' };

  if (pos.revokedSessions.includes(saved.sessionId)) {
    writeCustomerSession(null);
    return { kind: 'expired', tableNo: saved.tableNo, reason: 'settled' };
  }

  if (Date.now() > new Date(saved.expiresAt).getTime()) {
    writeCustomerSession(null);
    return { kind: 'expired', tableNo: saved.tableNo, reason: 'timed_out' };
  }

  const active = pos.activeTables[saved.tableNo];
  // Check if admin moved this customer's order or reopened the table with a newer sessionId
  if (active && active.sessionId !== saved.sessionId) {
    // Allow if the active session belongs to a moved order, else mark settled
    writeCustomerSession(null);
    return { kind: 'expired', tableNo: saved.tableNo, reason: 'settled' };
  }

  const table = TABLE_CONFIGS.find((t) => t.tableNo === saved.tableNo);
  if (!table) return { kind: 'none' };
  return { kind: 'active', session: saved, table };
}

export function clearCustomerTableSession() {
  writeCustomerSession(null);
}

/**
 * Forces a demo scan of Table N from the UI (simulating scanning the opaque QR code).
 */
export function startDemoTableScan(tableNo: number): CustomerSessionCheck {
  const table = TABLE_CONFIGS.find((t) => t.tableNo === tableNo);
  if (!table) return { kind: 'invalid_token' };
  const pos = loadPosState();
  const now = Date.now();
  const existing = pos.activeTables[tableNo];
  const session: TableSession =
    existing && new Date(existing.expiresAt).getTime() > now
      ? existing
      : {
          sessionId: `sess_${tableNo}_${Math.random().toString(36).slice(2, 8)}`,
          tableNo,
          openedAt: new Date(now).toISOString(),
          expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
        };
  pos.activeTables[tableNo] = session;
  savePosState(pos, true, 'STATE_UPDATED');
  writeCustomerSession(session);
  return { kind: 'active', session, table };
}

export function submitCustomerOrder(input: {
  mode: OrderMode;
  tableNo?: number;
  tableSessionId?: string;
  customerName: string;
  customerPhone?: string;
  pickupOtpVerified?: boolean;
  deliveryAddress?: string;
  items: NapoliCartItem[];
  note?: string;
}): PosOrder {
  const pos = loadPosState();
  const seq = pos.nextSeq;
  pos.nextSeq += 1;

  if (input.mode === 'dine_in' && input.tableNo) {
    const existing = pos.activeTables[input.tableNo];
    if (!existing) {
      const now = Date.now();
      pos.activeTables[input.tableNo] = {
        sessionId: input.tableSessionId || `sess_${input.tableNo}_${Math.random().toString(36).slice(2, 8)}`,
        tableNo: input.tableNo,
        openedAt: new Date(now).toISOString(),
        expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
        guestName: input.customerName,
      };
    } else if (!existing.guestName && input.customerName) {
      existing.guestName = input.customerName;
    }
  }

  const order = buildOrderPayload({
    seq,
    mode: input.mode,
    tableNo: input.tableNo,
    tableSessionId: input.tableSessionId || (input.tableNo ? pos.activeTables[input.tableNo]?.sessionId : undefined),
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    pickupOtpVerified: input.pickupOtpVerified,
    deliveryAddress: input.deliveryAddress,
    items: input.items,
    status: 'pending_accept',
    taxMode: pos.settings.taxMode,
    note: input.note,
  });

  pos.orders.unshift(order);
  savePosState(pos, true, 'NEW_ORDER', order.id);
  return order;
}

export function acceptOrderAndFireKot(orderId: string) {
  const pos = loadPosState();
  const order = pos.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.status = 'accepted_kot';
  order.kotPrintedAt = new Date().toISOString();
  if (order.mode === 'dine_in' && order.tableNo && !pos.activeTables[order.tableNo]) {
    const now = Date.now();
    pos.activeTables[order.tableNo] = {
      sessionId: order.tableSessionId || `sess_${order.tableNo}_${Math.random().toString(36).slice(2, 8)}`,
      tableNo: order.tableNo,
      openedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
      guestName: order.customerName,
    };
  }
  savePosState(pos, true, 'STATE_UPDATED', orderId);
}

export function markOrderServed(orderId: string) {
  const pos = loadPosState();
  const order = pos.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.status = 'served';
  savePosState(pos, true, 'STATE_UPDATED', orderId);
}

export function rejectOrder(orderId: string) {
  const pos = loadPosState();
  const order = pos.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.status = 'rejected';
  savePosState(pos, true, 'STATE_UPDATED', orderId);
}

/**
 * Moves an incoming or active dine-in order to another table (fixes "scanned yesterday's bookmark").
 */
export function moveOrderToTable(orderId: string, newTableNo: number) {
  const pos = loadPosState();
  const order = pos.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.mode = 'dine_in';
  order.tableNo = newTableNo;
  const now = Date.now();
  if (!pos.activeTables[newTableNo]) {
    pos.activeTables[newTableNo] = {
      sessionId: `sess_${newTableNo}_${Math.random().toString(36).slice(2, 8)}`,
      tableNo: newTableNo,
      openedAt: new Date(now).toISOString(),
      expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
      guestName: order.customerName,
    };
  }
  order.tableSessionId = pos.activeTables[newTableNo].sessionId;
  savePosState(pos, true, 'STATE_UPDATED', orderId);
}

export function adminOpenTable(tableNo: number, guestName?: string) {
  const pos = loadPosState();
  const now = Date.now();
  pos.activeTables[tableNo] = {
    sessionId: `sess_${tableNo}_${Math.random().toString(36).slice(2, 8)}`,
    tableNo,
    openedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
    guestName: guestName?.trim() || undefined,
  };
  savePosState(pos, true, 'STATE_UPDATED');
}

/**
 * Settles all active orders for a table (or a single pickup/delivery order),
 * marks them settled, and immediately revokes the table session URL/cookie.
 */
export function settleTableAndExpireSession(tableNo: number, paymentMethod: 'UPI' | 'Cash' | 'Card') {
  const pos = loadPosState();
  const session = pos.activeTables[tableNo];
  if (session) {
    pos.revokedSessions.push(session.sessionId);
    delete pos.activeTables[tableNo];
  }
  const nowIso = new Date().toISOString();
  pos.orders.forEach((order) => {
    if (
      order.mode === 'dine_in' &&
      order.tableNo === tableNo &&
      (order.status === 'accepted_kot' || order.status === 'served' || order.status === 'pending_accept')
    ) {
      if (order.tableSessionId && !pos.revokedSessions.includes(order.tableSessionId)) {
        pos.revokedSessions.push(order.tableSessionId);
      }
      order.status = 'settled';
      order.settledAt = nowIso;
      order.paymentMethod = paymentMethod;
    }
  });
  savePosState(pos, true, 'STATE_UPDATED');
}

export function settleSingleOrder(orderId: string, paymentMethod: 'UPI' | 'Cash' | 'Card') {
  const pos = loadPosState();
  const order = pos.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.status = 'settled';
  order.settledAt = new Date().toISOString();
  order.paymentMethod = paymentMethod;
  savePosState(pos, true, 'STATE_UPDATED', orderId);
}

export function updatePosSettings(partial: Partial<PosSettings>) {
  const pos = loadPosState();
  pos.settings = { ...pos.settings, ...partial };
  savePosState(pos, true, 'STATE_UPDATED');
}

export function resetDemoPosData() {
  const fresh = createDefaultState();
  savePosState(fresh, true, 'STATE_UPDATED');
  writeCustomerSession(null);
}

/**
 * Merges multiple accepted/served dine-in orders for a single table into one consolidated 80mm bill.
 */
export function buildConsolidatedTableBill(orders: PosOrder[], tableNo: number, taxMode: TaxMode = 'inclusive'): PosOrder | null {
  const tableOrders = orders.filter(
    (o) => o.mode === 'dine_in' && o.tableNo === tableNo && (o.status === 'accepted_kot' || o.status === 'served' || o.status === 'pending_accept'),
  );
  if (tableOrders.length === 0) return null;

  const mergedMap = new Map<string, NapoliCartItem>();
  tableOrders.forEach((order) => {
    order.items.forEach((item) => {
      const k = `${item.key}::${item.detail || ''}`;
      const prev = mergedMap.get(k);
      if (prev) {
        prev.qty += item.qty;
      } else {
        mergedMap.set(k, { ...item });
      }
    });
  });

  const mergedItems = Array.from(mergedMap.values());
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
  };
}
