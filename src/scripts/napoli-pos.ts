import {
  DEFAULT_POS_SETTINGS,
  SESSION_TTL_MS,
  TABLE_CONFIGS,
  buildConsolidatedTableBill,
  buildOrderPayload,
  computeTaxBreakdown,
  mergeCartItems,
  type CustomerSessionCheck,
  type NapoliCartItem,
  type OrderMode,
  type OrderStatus,
  type PaymentMethod,
  type PosOrder,
  type PosSettings,
  type PosState,
  type TableConfig,
  type TableSession,
  type TaxMode,
} from '../data/pos-shared';

export {
  DEFAULT_POS_SETTINGS,
  TABLE_CONFIGS,
  buildConsolidatedTableBill,
  computeTaxBreakdown,
  type CustomerSessionCheck,
  type OrderMode,
  type OrderStatus,
  type PaymentMethod,
  type PosOrder,
  type PosSettings,
  type PosState,
  type TableConfig,
  type TableSession,
  type TaxMode,
};

const POS_STATE_KEY = 'napoli-crusto-pos-v2';
const CUSTOMER_SESSION_KEY = 'napoli-crusto-table-sess-v1';
const SESSION_COOKIE_NAME = 'nc_table_sess';
const CHANNEL_NAME = 'napoli-pos-channel';

let backendMode: 'unknown' | 'd1' | 'local' = 'unknown';

export function getBackendMode(): 'unknown' | 'd1' | 'local' {
  return backendMode;
}

function createDefaultState(): PosState {
  const now = Date.now();
  return {
    nextSeq: 102,
    orders: [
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
    ],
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
    settings: { ...DEFAULT_POS_SETTINGS },
  };
}

export function loadLocalPosState(): PosState {
  try {
    const raw = localStorage.getItem(POS_STATE_KEY);
    if (!raw) {
      const initial = createDefaultState();
      saveLocalPosState(initial, false);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<PosState>;
    return {
      nextSeq: typeof parsed.nextSeq === 'number' ? parsed.nextSeq : 102,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      activeTables: parsed.activeTables && typeof parsed.activeTables === 'object' ? parsed.activeTables : {},
      revokedSessions: Array.isArray(parsed.revokedSessions) ? parsed.revokedSessions : [],
      settings: { ...DEFAULT_POS_SETTINGS, ...(parsed.settings || {}) },
    };
  } catch {
    return createDefaultState();
  }
}

function saveLocalPosState(
  state: PosState,
  notify = true,
  eventType: 'NEW_ORDER' | 'STATE_UPDATED' = 'STATE_UPDATED',
  orderId?: string,
) {
  try {
    localStorage.setItem(POS_STATE_KEY, JSON.stringify(state));
    if (notify && typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      ch.postMessage({ type: eventType, orderId, ts: Date.now() });
      ch.close();
    }
  } catch {
    // ignore storage quota errors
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
    channel.addEventListener('message', (ev) => onChange(ev.data));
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
    // ignore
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

export function clearCustomerTableSession() {
  writeCustomerSession(null);
}

async function apiJson<T>(
  path: string,
  init?: RequestInit,
): Promise<{ ok: true; status: number; data: T } | { ok: false; status: number; error?: string; unavailable?: boolean }> {
  try {
    const res = await fetch(`/api/pos/${path}`, {
      credentials: 'same-origin',
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    });
    if (res.status === 404 || res.status === 503) {
      const errBody = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 404 || errBody.error === 'D1_NOT_BOUND') {
        backendMode = 'local';
        return { ok: false, status: res.status, error: errBody.error, unavailable: true };
      }
    }
    const data = (await res.json().catch(() => ({}))) as T & { error?: string; message?: string };
    if (!res.ok) {
      if (res.status !== 401 && res.status !== 400 && res.status !== 409) {
        backendMode = 'local';
      } else {
        backendMode = 'd1';
      }
      return { ok: false, status: res.status, error: data.message || data.error || 'Request failed' };
    }
    backendMode = 'd1';
    return { ok: true, status: res.status, data };
  } catch {
    backendMode = 'local';
    return { ok: false, status: 0, unavailable: true };
  }
}

// ==========================================
// CUSTOMER API + LOCAL FALLBACK ADAPTERS
// ==========================================

export async function fetchPublicConfig(orderId?: string): Promise<{
  settings: PosSettings;
  order: PosOrder | null;
}> {
  const qs = orderId ? `?orderId=${encodeURIComponent(orderId)}` : '';
  const res = await apiJson<{ ok: boolean; settings: PosSettings; order: PosOrder | null }>(`public-config${qs}`);
  if (res.ok) {
    return {
      settings: { ...DEFAULT_POS_SETTINGS, ...res.data.settings },
      order: res.data.order,
    };
  }
  const local = loadLocalPosState();
  const order = orderId ? local.orders.find((o) => o.id === orderId) || null : null;
  return { settings: local.settings, order };
}

export async function resolveCustomerTableSession(): Promise<CustomerSessionCheck> {
  const url = new URL(window.location.href);
  const tokenParam = url.searchParams.get('t');

  if (tokenParam) {
    url.searchParams.delete('t');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);

    const remote = await apiJson<CustomerSessionCheck>('scan', {
      method: 'POST',
      body: JSON.stringify({ token: tokenParam }),
    });
    if (remote.ok) {
      if (remote.data.kind === 'active') {
        writeCustomerSession(remote.data.session);
      } else {
        writeCustomerSession(null);
      }
      return remote.data;
    }

    // Local fallback
    const table = TABLE_CONFIGS.find((t) => t.token === tokenParam);
    if (!table) return { kind: 'invalid_token' };
    const pos = loadLocalPosState();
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
      saveLocalPosState(pos, true, 'STATE_UPDATED');
    }
    writeCustomerSession(session);
    return { kind: 'active', session, table };
  }

  const saved = readStoredCustomerSession();
  if (!saved) return { kind: 'none' };

  const remoteCheck = await apiJson<CustomerSessionCheck>(`session?sessionId=${encodeURIComponent(saved.sessionId)}`);
  if (remoteCheck.ok) {
    if (remoteCheck.data.kind === 'active') {
      writeCustomerSession(remoteCheck.data.session);
    } else {
      writeCustomerSession(null);
    }
    return remoteCheck.data;
  }

  // Local fallback
  const pos = loadLocalPosState();
  if (pos.revokedSessions.includes(saved.sessionId)) {
    writeCustomerSession(null);
    return { kind: 'expired', tableNo: saved.tableNo, reason: 'settled' };
  }
  if (Date.now() > new Date(saved.expiresAt).getTime()) {
    writeCustomerSession(null);
    return { kind: 'expired', tableNo: saved.tableNo, reason: 'timed_out' };
  }
  const active = pos.activeTables[saved.tableNo];
  if (active && active.sessionId !== saved.sessionId) {
    writeCustomerSession(null);
    return { kind: 'expired', tableNo: saved.tableNo, reason: 'settled' };
  }
  const table = TABLE_CONFIGS.find((t) => t.tableNo === saved.tableNo);
  if (!table) return { kind: 'none' };
  return { kind: 'active', session: saved, table };
}

export async function submitCustomerOrder(input: {
  appendOrderId?: string;
  mode: OrderMode;
  tableNo?: number;
  tableSessionId?: string;
  customerName: string;
  customerPhone?: string;
  pickupOtpVerified?: boolean;
  deliveryAddress?: string;
  items: NapoliCartItem[];
  note?: string;
}): Promise<{ ok: true; order: PosOrder; appended?: boolean } | { ok: false; error: string }> {
  const remote = await apiJson<{ ok: true; order: PosOrder; appended?: boolean }>('orders', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  if (remote.ok) {
    return { ok: true, order: remote.data.order, appended: remote.data.appended };
  }
  if (!remote.unavailable) {
    return { ok: false, error: remote.error || 'Could not place order.' };
  }

  // Local fallback
  const pos = loadLocalPosState();

  let sessionId = input.tableSessionId;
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
    sessionId = pos.activeTables[input.tableNo].sessionId;
  }

  const isOpenStatus = (s: OrderStatus) => s === 'pending_accept' || s === 'accepted_kot' || s === 'served';
  let existingOrder = input.appendOrderId
    ? pos.orders.find((o) => o.id === input.appendOrderId && isOpenStatus(o.status))
    : undefined;
  if (!existingOrder && input.mode === 'dine_in' && sessionId) {
    existingOrder = pos.orders.find(
      (o) => o.mode === 'dine_in' && o.tableSessionId === sessionId && isOpenStatus(o.status),
    );
  }

  if (existingOrder) {
    existingOrder.items = mergeCartItems(existingOrder.items, input.items);
    const taxes = computeTaxBreakdown(existingOrder.items, existingOrder.taxMode || pos.settings.taxMode);
    existingOrder.subtotal = taxes.subtotal;
    existingOrder.cgst = taxes.cgst;
    existingOrder.sgst = taxes.sgst;
    existingOrder.roundOff = taxes.roundOff;
    existingOrder.grandTotal = taxes.grandTotal;
    const incomingNote = input.note?.trim();
    if (incomingNote) {
      existingOrder.note = existingOrder.note ? `${existingOrder.note} | Add-on: ${incomingNote}` : incomingNote;
    }
    saveLocalPosState(pos, true, 'STATE_UPDATED', existingOrder.id);
    return { ok: true, order: existingOrder, appended: true };
  }

  const seq = pos.nextSeq;
  pos.nextSeq += 1;

  const order = buildOrderPayload({
    seq,
    mode: input.mode,
    tableNo: input.tableNo,
    tableSessionId: sessionId,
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
  saveLocalPosState(pos, true, 'NEW_ORDER', order.id);
  return { ok: true, order, appended: false };
}

// ==========================================
// ADMIN API + LOCAL FALLBACK ADAPTERS
// ==========================================

export async function adminLogin(pin: string): Promise<{ ok: boolean; error?: string }> {
  const remote = await apiJson<{ ok: true }>('admin/login', {
    method: 'POST',
    body: JSON.stringify({ pin }),
  });
  if (remote.ok) return { ok: true };
  if (!remote.unavailable) return { ok: false, error: remote.error || 'Invalid Counter PIN.' };

  if (pin.trim() && pin.trim() !== '1234') {
    return { ok: false, error: 'Demo PIN is 1234.' };
  }
  return { ok: true };
}

export async function adminLogout(): Promise<void> {
  await apiJson('admin/logout', { method: 'POST' });
}

export async function fetchAdminState(): Promise<{ unauthorized?: boolean; state: PosState }> {
  const remote = await apiJson<PosState>('admin/state');
  if (remote.ok) {
    return { state: remote.data };
  }
  if (remote.status === 401) {
    return { unauthorized: true, state: loadLocalPosState() };
  }
  return { state: loadLocalPosState() };
}

export async function acceptOrderAndFireKot(orderId: string): Promise<void> {
  const remote = await apiJson(`admin/orders/${encodeURIComponent(orderId)}/accept`, { method: 'POST' });
  if (remote.ok || !remote.unavailable) return;

  const pos = loadLocalPosState();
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
  saveLocalPosState(pos, true, 'STATE_UPDATED', orderId);
}

export async function markOrderServed(orderId: string): Promise<void> {
  const remote = await apiJson(`admin/orders/${encodeURIComponent(orderId)}/serve`, { method: 'POST' });
  if (remote.ok || !remote.unavailable) return;

  const pos = loadLocalPosState();
  const order = pos.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.status = 'served';
  saveLocalPosState(pos, true, 'STATE_UPDATED', orderId);
}

export async function rejectOrder(orderId: string): Promise<void> {
  const remote = await apiJson(`admin/orders/${encodeURIComponent(orderId)}/reject`, { method: 'POST' });
  if (remote.ok || !remote.unavailable) return;

  const pos = loadLocalPosState();
  const order = pos.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.status = 'rejected';
  saveLocalPosState(pos, true, 'STATE_UPDATED', orderId);
}

export async function removeOrderItem(
  orderId: string,
  index: number,
  mode: 'decrement' | 'remove' = 'decrement',
): Promise<void> {
  const remote = await apiJson(`admin/orders/${encodeURIComponent(orderId)}/remove-item`, {
    method: 'POST',
    body: JSON.stringify({ index, mode }),
  });
  if (remote.ok || !remote.unavailable) return;

  const pos = loadLocalPosState();
  const order = pos.orders.find((o) => o.id === orderId);
  if (!order || index < 0 || index >= order.items.length) return;
  if (mode === 'remove' || order.items[index].qty <= 1) {
    order.items.splice(index, 1);
  } else {
    order.items[index].qty -= 1;
  }
  if (order.items.length === 0) {
    order.subtotal = 0;
    order.cgst = 0;
    order.sgst = 0;
    order.roundOff = 0;
    order.grandTotal = 0;
    order.status = 'rejected';
  } else {
    const taxes = computeTaxBreakdown(order.items, order.taxMode || pos.settings.taxMode);
    order.subtotal = taxes.subtotal;
    order.cgst = taxes.cgst;
    order.sgst = taxes.sgst;
    order.roundOff = taxes.roundOff;
    order.grandTotal = taxes.grandTotal;
  }
  saveLocalPosState(pos, true, 'STATE_UPDATED', orderId);
}

export async function moveOrderToTable(orderId: string, newTableNo: number): Promise<void> {
  const remote = await apiJson(`admin/orders/${encodeURIComponent(orderId)}/move-table`, {
    method: 'POST',
    body: JSON.stringify({ tableNo: newTableNo }),
  });
  if (remote.ok || !remote.unavailable) return;

  const pos = loadLocalPosState();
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
  saveLocalPosState(pos, true, 'STATE_UPDATED', orderId);
}

export async function adminOpenTable(tableNo: number, guestName?: string): Promise<void> {
  const remote = await apiJson(`admin/tables/${tableNo}/open`, {
    method: 'POST',
    body: JSON.stringify({ guestName }),
  });
  if (remote.ok || !remote.unavailable) return;

  const pos = loadLocalPosState();
  const now = Date.now();
  pos.activeTables[tableNo] = {
    sessionId: `sess_${tableNo}_${Math.random().toString(36).slice(2, 8)}`,
    tableNo,
    openedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
    guestName: guestName?.trim() || undefined,
  };
  saveLocalPosState(pos, true, 'STATE_UPDATED');
}

export async function settleTableAndExpireSession(tableNo: number, paymentMethod: PaymentMethod): Promise<void> {
  const remote = await apiJson(`admin/tables/${tableNo}/settle`, {
    method: 'POST',
    body: JSON.stringify({ paymentMethod }),
  });
  if (remote.ok || !remote.unavailable) return;

  const pos = loadLocalPosState();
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
  saveLocalPosState(pos, true, 'STATE_UPDATED');
}

export async function settleSingleOrder(orderId: string, paymentMethod: PaymentMethod): Promise<void> {
  const remote = await apiJson(`admin/orders/${encodeURIComponent(orderId)}/settle`, {
    method: 'POST',
    body: JSON.stringify({ paymentMethod }),
  });
  if (remote.ok || !remote.unavailable) return;

  const pos = loadLocalPosState();
  const order = pos.orders.find((o) => o.id === orderId);
  if (!order) return;
  order.status = 'settled';
  order.settledAt = new Date().toISOString();
  order.paymentMethod = paymentMethod;
  saveLocalPosState(pos, true, 'STATE_UPDATED', orderId);
}

export async function updatePosSettings(partial: Partial<PosSettings>): Promise<void> {
  const remote = await apiJson('admin/settings', {
    method: 'POST',
    body: JSON.stringify(partial),
  });
  if (remote.ok || !remote.unavailable) return;

  const pos = loadLocalPosState();
  pos.settings = { ...pos.settings, ...partial };
  saveLocalPosState(pos, true, 'STATE_UPDATED');
}

export async function resetDemoPosData(): Promise<void> {
  const remote = await apiJson('admin/reset', { method: 'POST' });
  if (remote.ok) {
    writeCustomerSession(null);
    return;
  }
  const fresh = createDefaultState();
  saveLocalPosState(fresh, true, 'STATE_UPDATED');
  writeCustomerSession(null);
}
