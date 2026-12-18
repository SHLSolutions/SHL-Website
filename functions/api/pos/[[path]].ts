import {
  DEFAULT_POS_SETTINGS,
  SESSION_TTL_MS,
  TABLE_CONFIGS,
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
  type TableSession,
  type TaxMode,
} from '../../../src/data/pos-shared';

type D1Result<T = Record<string, unknown>> = {
  results: T[];
  success: boolean;
};

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}

type Env = {
  POS_DB?: D1Database;
  ADMIN_PIN?: string;
  ADMIN_SECRET?: string;
};

type PagesContext = {
  request: Request;
  env: Env;
  params: { path?: string[] | string };
};

const ADMIN_COOKIE = 'nc_admin_auth';
let schemaBootstrapped = false;

function json(data: unknown, status = 200, extraHeaders?: Record<string, string>) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(extraHeaders || {}),
    },
  });
}

function parseCookies(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function getAdminSecret(env: Env): string {
  return env.ADMIN_SECRET || env.ADMIN_PIN || 'napoli-crusto-demo-secret-2026';
}

async function signAdminToken(secret: string, expiresAt: number): Promise<string> {
  const payload = `admin.${expiresAt}`;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  const sigHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${payload}.${sigHex}`;
}

async function verifyAdminCookie(request: Request, env: Env): Promise<boolean> {
  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = cookies[ADMIN_COOKIE];
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'admin') return false;
  const exp = Number(parts[1]);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const secret = getAdminSecret(env);
  const expected = await signAdminToken(secret, exp);
  return expected === token;
}

async function ensureSchemaAndSeed(db: D1Database) {
  if (!schemaBootstrapped) {
    await db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS pos_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        dine_in_enabled INTEGER NOT NULL DEFAULT 1,
        pickup_enabled INTEGER NOT NULL DEFAULT 1,
        delivery_enabled INTEGER NOT NULL DEFAULT 0,
        require_pickup_otp INTEGER NOT NULL DEFAULT 1,
        require_admin_open_table INTEGER NOT NULL DEFAULT 0,
        tax_mode TEXT NOT NULL DEFAULT 'inclusive',
        upi_id TEXT NOT NULL DEFAULT 'napolicrusto.virar@okaxis',
        shop_phone TEXT NOT NULL DEFAULT '+91 98200 45120',
        next_seq INTEGER NOT NULL DEFAULT 102,
        updated_at TEXT NOT NULL
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS table_sessions (
        session_id TEXT PRIMARY KEY,
        table_no INTEGER NOT NULL,
        guest_name TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        opened_at TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        revoked_at TEXT
      )`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_table_sessions_lookup ON table_sessions (table_no, status)`),
      db.prepare(`CREATE TABLE IF NOT EXISTS pos_orders (
        id TEXT PRIMARY KEY,
        bill_no TEXT NOT NULL,
        mode TEXT NOT NULL,
        table_no INTEGER,
        table_session_id TEXT,
        customer_name TEXT NOT NULL,
        customer_phone TEXT,
        pickup_otp_verified INTEGER NOT NULL DEFAULT 0,
        delivery_address TEXT,
        items_json TEXT NOT NULL,
        subtotal REAL NOT NULL,
        cgst REAL NOT NULL,
        sgst REAL NOT NULL,
        round_off REAL NOT NULL,
        grand_total REAL NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending_accept',
        tax_mode TEXT NOT NULL DEFAULT 'inclusive',
        note TEXT,
        created_at TEXT NOT NULL,
        kot_printed_at TEXT,
        settled_at TEXT,
        payment_method TEXT
      )`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_pos_orders_status_created ON pos_orders (status, created_at DESC)`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_pos_orders_table_status ON pos_orders (table_no, status)`),
    ]);
    schemaBootstrapped = true;
  }

  const nowIso = new Date().toISOString();
  await db
    .prepare(
      `INSERT OR IGNORE INTO pos_settings (id, dine_in_enabled, pickup_enabled, delivery_enabled, require_pickup_otp, require_admin_open_table, tax_mode, upi_id, shop_phone, next_seq, updated_at)
       VALUES (1, 1, 1, 0, 1, 0, 'inclusive', ?, ?, 102, ?)`,
    )
    .bind(DEFAULT_POS_SETTINGS.upiId, DEFAULT_POS_SETTINGS.shopPhone, nowIso)
    .run();

  const existingOrder = await db.prepare('SELECT id FROM pos_orders LIMIT 1').first();
  const settingsRow = await db.prepare('SELECT next_seq FROM pos_settings WHERE id = 1').first<{ next_seq: number }>();
  if (!existingOrder && settingsRow?.next_seq === 102) {
    await seedDemoOrder(db);
  }
}

async function seedDemoOrder(db: D1Database) {
  const now = Date.now();
  const openedAt = new Date(now - 20 * 60 * 1000).toISOString();
  const expiresAt = new Date(now + SESSION_TTL_MS).toISOString();
  const seeded = buildOrderPayload({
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
  });

  await db.batch([
    db
      .prepare(
        `INSERT OR REPLACE INTO table_sessions (session_id, table_no, guest_name, status, opened_at, expires_at, revoked_at)
         VALUES (?, ?, ?, 'active', ?, ?, NULL)`,
      )
      .bind('sess_seed_t2', 2, 'Aarav & Friends', openedAt, expiresAt),
    db
      .prepare(
        `INSERT OR REPLACE INTO pos_orders (id, bill_no, mode, table_no, table_session_id, customer_name, customer_phone, pickup_otp_verified, delivery_address, items_json, subtotal, cgst, sgst, round_off, grand_total, status, tax_mode, note, created_at, kot_printed_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, 0, NULL, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
      )
      .bind(
        seeded.id,
        seeded.billNo,
        seeded.mode,
        seeded.tableNo ?? null,
        seeded.tableSessionId ?? null,
        seeded.customerName,
        JSON.stringify(seeded.items),
        seeded.subtotal,
        seeded.cgst,
        seeded.sgst,
        seeded.roundOff,
        seeded.grandTotal,
        seeded.status,
        seeded.taxMode || 'inclusive',
        seeded.createdAt,
        seeded.kotPrintedAt ?? null,
      ),
  ]);
}

type SettingsRow = {
  dine_in_enabled: number;
  pickup_enabled: number;
  delivery_enabled: number;
  require_pickup_otp: number;
  require_admin_open_table: number;
  tax_mode: string;
  upi_id: string;
  shop_phone: string;
  next_seq: number;
};

function mapSettings(row: SettingsRow | null): { settings: PosSettings; nextSeq: number } {
  if (!row) return { settings: { ...DEFAULT_POS_SETTINGS }, nextSeq: 102 };
  return {
    settings: {
      dineInEnabled: Boolean(row.dine_in_enabled),
      pickupEnabled: Boolean(row.pickup_enabled),
      deliveryEnabled: Boolean(row.delivery_enabled),
      requirePickupOtp: Boolean(row.require_pickup_otp),
      requireAdminOpenTable: Boolean(row.require_admin_open_table),
      taxMode: row.tax_mode === 'exclusive_5' ? 'exclusive_5' : 'inclusive',
      upiId: row.upi_id || DEFAULT_POS_SETTINGS.upiId,
      shopPhone: row.shop_phone || DEFAULT_POS_SETTINGS.shopPhone,
    },
    nextSeq: row.next_seq || 102,
  };
}

type SessionRow = {
  session_id: string;
  table_no: number;
  guest_name: string | null;
  status: string;
  opened_at: string;
  expires_at: string;
};

function mapSession(row: SessionRow): TableSession {
  return {
    sessionId: row.session_id,
    tableNo: row.table_no,
    guestName: row.guest_name || undefined,
    openedAt: row.opened_at,
    expiresAt: row.expires_at,
  };
}

type OrderRow = {
  id: string;
  bill_no: string;
  mode: string;
  table_no: number | null;
  table_session_id: string | null;
  customer_name: string;
  customer_phone: string | null;
  pickup_otp_verified: number;
  delivery_address: string | null;
  items_json: string;
  subtotal: number;
  cgst: number;
  sgst: number;
  round_off: number;
  grand_total: number;
  status: string;
  tax_mode: string;
  note: string | null;
  created_at: string;
  kot_printed_at: string | null;
  settled_at: string | null;
  payment_method: string | null;
};

function mapOrder(row: OrderRow): PosOrder {
  let items: NapoliCartItem[] = [];
  try {
    items = JSON.parse(row.items_json) as NapoliCartItem[];
  } catch {
    items = [];
  }
  return {
    id: row.id,
    billNo: row.bill_no,
    createdAt: row.created_at,
    mode: (row.mode as OrderMode) || 'dine_in',
    tableNo: row.table_no ?? undefined,
    tableSessionId: row.table_session_id ?? undefined,
    customerName: row.customer_name,
    customerPhone: row.customer_phone ?? undefined,
    pickupOtpVerified: Boolean(row.pickup_otp_verified),
    deliveryAddress: row.delivery_address ?? undefined,
    items,
    subtotal: Number(row.subtotal),
    cgst: Number(row.cgst),
    sgst: Number(row.sgst),
    roundOff: Number(row.round_off),
    grandTotal: Number(row.grand_total),
    status: (row.status as OrderStatus) || 'pending_accept',
    taxMode: row.tax_mode === 'exclusive_5' ? 'exclusive_5' : 'inclusive',
    note: row.note ?? undefined,
    kotPrintedAt: row.kot_printed_at ?? undefined,
    settledAt: row.settled_at ?? undefined,
    paymentMethod: (row.payment_method as PaymentMethod) || undefined,
  };
}

async function getActiveSessionForTable(db: D1Database, tableNo: number): Promise<TableSession | null> {
  const row = await db
    .prepare(`SELECT session_id, table_no, guest_name, status, opened_at, expires_at FROM table_sessions WHERE table_no = ? AND status = 'active' ORDER BY opened_at DESC LIMIT 1`)
    .bind(tableNo)
    .first<SessionRow>();
  if (!row) return null;
  if (Date.now() > new Date(row.expires_at).getTime()) {
    await db
      .prepare(`UPDATE table_sessions SET status = 'expired' WHERE session_id = ?`)
      .bind(row.session_id)
      .run();
    return null;
  }
  return mapSession(row);
}

async function ensureActiveTableSession(db: D1Database, tableNo: number, guestName?: string): Promise<TableSession> {
  const existing = await getActiveSessionForTable(db, tableNo);
  if (existing) {
    if (!existing.guestName && guestName?.trim()) {
      await db.prepare('UPDATE table_sessions SET guest_name = ? WHERE session_id = ?').bind(guestName.trim(), existing.sessionId).run();
      existing.guestName = guestName.trim();
    }
    return existing;
  }
  const now = Date.now();
  const session: TableSession = {
    sessionId: `sess_${tableNo}_${crypto.randomUUID().slice(0, 8)}`,
    tableNo,
    openedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
    guestName: guestName?.trim() || undefined,
  };
  await db
    .prepare(
      `INSERT INTO table_sessions (session_id, table_no, guest_name, status, opened_at, expires_at) VALUES (?, ?, ?, 'active', ?, ?)`,
    )
    .bind(session.sessionId, tableNo, session.guestName ?? null, session.openedAt, session.expiresAt)
    .run();
  return session;
}

export const onRequest = async (context: PagesContext): Promise<Response> => {
  const { request, env, params } = context;
  if (!env.POS_DB) {
    return json({ error: 'D1_NOT_BOUND', message: 'Bind D1 database as POS_DB in Cloudflare Pages.' }, 503);
  }

  const db = env.POS_DB;
  await ensureSchemaAndSeed(db);

  const segments = Array.isArray(params.path) ? params.path : params.path ? [params.path] : [];
  const route = segments.join('/');
  const method = request.method.toUpperCase();
  const url = new URL(request.url);

  // 1. Public store settings + customer's own order status check
  if (method === 'GET' && route === 'public-config') {
    const sRow = await db.prepare('SELECT * FROM pos_settings WHERE id = 1').first<SettingsRow>();
    const { settings } = mapSettings(sRow);
    const orderId = url.searchParams.get('orderId');
    let order: PosOrder | null = null;
    if (orderId) {
      const oRow = await db.prepare('SELECT * FROM pos_orders WHERE id = ?').bind(orderId).first<OrderRow>();
      if (oRow) order = mapOrder(oRow);
    }
    return json({
      ok: true,
      settings: {
        dineInEnabled: settings.dineInEnabled,
        pickupEnabled: settings.pickupEnabled,
        deliveryEnabled: settings.deliveryEnabled,
        requirePickupOtp: settings.requirePickupOtp,
        requireAdminOpenTable: settings.requireAdminOpenTable,
        taxMode: settings.taxMode,
      },
      order,
    });
  }

  // 2. Validate QR token & issue/attach table session
  if (method === 'POST' && route === 'scan') {
    const body = (await request.json().catch(() => ({}))) as { token?: string; tableNo?: number };
    const table =
      typeof body.token === 'string'
        ? TABLE_CONFIGS.find((t) => t.token === body.token)
        : typeof body.tableNo === 'number'
          ? TABLE_CONFIGS.find((t) => t.tableNo === body.tableNo)
          : undefined;
    if (!table) {
      return json({ kind: 'invalid_token' } satisfies CustomerSessionCheck);
    }

    const sRow = await db.prepare('SELECT * FROM pos_settings WHERE id = 1').first<SettingsRow>();
    const { settings } = mapSettings(sRow);
    const existing = await getActiveSessionForTable(db, table.tableNo);

    if (settings.requireAdminOpenTable && !existing) {
      return json({ kind: 'expired', tableNo: table.tableNo, reason: 'table_closed' } satisfies CustomerSessionCheck);
    }

    const session = existing || (await ensureActiveTableSession(db, table.tableNo));
    return json({ kind: 'active', session, table } satisfies CustomerSessionCheck);
  }

  // 3. Check whether an existing customer table session is still active or settled/revoked
  if (method === 'GET' && route === 'session') {
    const sessionId = url.searchParams.get('sessionId');
    if (!sessionId) return json({ kind: 'none' } satisfies CustomerSessionCheck);

    const row = await db
      .prepare('SELECT session_id, table_no, guest_name, status, opened_at, expires_at FROM table_sessions WHERE session_id = ?')
      .bind(sessionId)
      .first<SessionRow>();
    if (!row) return json({ kind: 'none' } satisfies CustomerSessionCheck);

    if (row.status === 'revoked') {
      return json({ kind: 'expired', tableNo: row.table_no, reason: 'settled' } satisfies CustomerSessionCheck);
    }
    if (row.status !== 'active' || Date.now() > new Date(row.expires_at).getTime()) {
      return json({ kind: 'expired', tableNo: row.table_no, reason: 'timed_out' } satisfies CustomerSessionCheck);
    }
    const table = TABLE_CONFIGS.find((t) => t.tableNo === row.table_no);
    if (!table) return json({ kind: 'none' } satisfies CustomerSessionCheck);
    return json({ kind: 'active', session: mapSession(row), table } satisfies CustomerSessionCheck);
  }

  // 4. Customer submits order -> saved to D1 (or appended to existing open order/bill)
  if (method === 'POST' && route === 'orders') {
    const body = (await request.json().catch(() => ({}))) as {
      appendOrderId?: string;
      mode?: OrderMode;
      tableNo?: number;
      tableSessionId?: string;
      customerName?: string;
      customerPhone?: string;
      pickupOtpVerified?: boolean;
      deliveryAddress?: string;
      items?: NapoliCartItem[];
      note?: string;
    };

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items: NapoliCartItem[] = rawItems
      .filter((i) => i && typeof i.name === 'string' && Number(i.price) > 0 && Number(i.qty) > 0)
      .map((i) => ({
        key: String(i.key || i.name).slice(0, 80),
        name: String(i.name).slice(0, 120),
        detail: i.detail ? String(i.detail).slice(0, 260) : undefined,
        price: Math.round(Number(i.price)),
        qty: Math.min(25, Math.max(1, Math.round(Number(i.qty)))),
      }));

    if (items.length === 0) {
      return json({ error: 'EMPTY_CART', message: 'Add at least one item.' }, 400);
    }

    const mode: OrderMode = body.mode === 'pickup' || body.mode === 'delivery' ? body.mode : 'dine_in';
    const sRow = await db.prepare('SELECT * FROM pos_settings WHERE id = 1').first<SettingsRow>();
    const { settings } = mapSettings(sRow);

    let tableNo = mode === 'dine_in' && body.tableNo ? Number(body.tableNo) : undefined;
    if (tableNo && (tableNo < 1 || tableNo > 8)) tableNo = undefined;

    let activeSessId: string | undefined;
    if (mode === 'dine_in' && tableNo) {
      if (body.tableSessionId) {
        const sCheck = await db
          .prepare('SELECT status, expires_at FROM table_sessions WHERE session_id = ?')
          .bind(body.tableSessionId)
          .first<{ status: string; expires_at: string }>();
        if (sCheck && sCheck.status === 'revoked') {
          return json({ error: 'SESSION_EXPIRED', message: `Table ${tableNo} bill was settled. Please scan your table QR again.` }, 409);
        }
      }
      const sess = await ensureActiveTableSession(db, tableNo, body.customerName);
      activeSessId = sess.sessionId;
    }

    // Check if an open order exists to append to (same bill)
    let existingOrderRow: OrderRow | null = null;
    if (body.appendOrderId) {
      existingOrderRow = await db
        .prepare(`SELECT * FROM pos_orders WHERE id = ? AND status IN ('pending_accept', 'accepted_kot', 'served')`)
        .bind(body.appendOrderId)
        .first<OrderRow>();
    }
    if (!existingOrderRow && mode === 'dine_in' && activeSessId) {
      existingOrderRow = await db
        .prepare(
          `SELECT * FROM pos_orders WHERE mode = 'dine_in' AND table_session_id = ? AND status IN ('pending_accept', 'accepted_kot', 'served') ORDER BY created_at ASC LIMIT 1`,
        )
        .bind(activeSessId)
        .first<OrderRow>();
    }

    if (existingOrderRow) {
      const existingOrder = mapOrder(existingOrderRow);
      const mergedItems = mergeCartItems(existingOrder.items, items);
      const effectiveTaxMode = existingOrder.taxMode || settings.taxMode;
      const taxes = computeTaxBreakdown(mergedItems, effectiveTaxMode);
      const incomingNote = body.note?.trim();
      const mergedNote = incomingNote
        ? existingOrder.note
          ? `${existingOrder.note} | Add-on: ${incomingNote}`
          : incomingNote
        : existingOrder.note;

      await db
        .prepare(
          `UPDATE pos_orders SET items_json = ?, subtotal = ?, cgst = ?, sgst = ?, round_off = ?, grand_total = ?, note = ? WHERE id = ?`,
        )
        .bind(
          JSON.stringify(mergedItems),
          taxes.subtotal,
          taxes.cgst,
          taxes.sgst,
          taxes.roundOff,
          taxes.grandTotal,
          mergedNote ?? null,
          existingOrder.id,
        )
        .run();

      const updated: PosOrder = {
        ...existingOrder,
        items: mergedItems,
        ...taxes,
        note: mergedNote,
      };
      return json({ ok: true, order: updated, appended: true });
    }

    const seqRow = await db
      .prepare('UPDATE pos_settings SET next_seq = next_seq + 1, updated_at = ? WHERE id = 1 RETURNING next_seq')
      .bind(new Date().toISOString())
      .first<{ next_seq: number }>();
    const seq = (seqRow?.next_seq ?? 103) - 1;

    const order = buildOrderPayload({
      seq,
      mode,
      tableNo,
      tableSessionId: activeSessId,
      customerName: body.customerName || 'Walk-in Guest',
      customerPhone: body.customerPhone,
      pickupOtpVerified: body.pickupOtpVerified,
      deliveryAddress: body.deliveryAddress,
      items,
      status: 'pending_accept',
      taxMode: settings.taxMode,
      note: body.note,
    });

    await db
      .prepare(
        `INSERT INTO pos_orders (id, bill_no, mode, table_no, table_session_id, customer_name, customer_phone, pickup_otp_verified, delivery_address, items_json, subtotal, cgst, sgst, round_off, grand_total, status, tax_mode, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        order.id,
        order.billNo,
        order.mode,
        order.tableNo ?? null,
        order.tableSessionId ?? null,
        order.customerName,
        order.customerPhone ?? null,
        order.pickupOtpVerified ? 1 : 0,
        order.deliveryAddress ?? null,
        JSON.stringify(order.items),
        order.subtotal,
        order.cgst,
        order.sgst,
        order.roundOff,
        order.grandTotal,
        order.status,
        order.taxMode || settings.taxMode,
        order.note ?? null,
        order.createdAt,
      )
      .run();

    return json({ ok: true, order });
  }

  // 5. Admin Login / Logout
  if (method === 'POST' && route === 'admin/login') {
    const body = (await request.json().catch(() => ({}))) as { pin?: string };
    const expectedPin = env.ADMIN_PIN || '1234';
    if ((body.pin || '').trim() !== expectedPin) {
      return json({ error: 'INVALID_PIN', message: 'Invalid Counter PIN.' }, 401);
    }
    const exp = Date.now() + 12 * 60 * 60 * 1000;
    const secret = getAdminSecret(env);
    const token = await signAdminToken(secret, exp);
    const secureFlag = url.protocol === 'https:' ? '; Secure' : '';
    return json(
      { ok: true },
      200,
      { 'Set-Cookie': `${ADMIN_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=43200${secureFlag}` },
    );
  }

  if (method === 'POST' && route === 'admin/logout') {
    const secureFlag = url.protocol === 'https:' ? '; Secure' : '';
    return json(
      { ok: true },
      200,
      { 'Set-Cookie': `${ADMIN_COOKIE}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secureFlag}` },
    );
  }

  // All remaining routes under admin/* require valid admin cookie
  if (route.startsWith('admin/')) {
    const authed = await verifyAdminCookie(request, env);
    if (!authed) {
      return json({ error: 'UNAUTHORIZED', message: 'Admin session expired or not logged in.' }, 401);
    }

    if (method === 'GET' && route === 'admin/state') {
      const sRow = await db.prepare('SELECT * FROM pos_settings WHERE id = 1').first<SettingsRow>();
      const { settings, nextSeq } = mapSettings(sRow);

      const sessRes = await db
        .prepare(`SELECT session_id, table_no, guest_name, status, opened_at, expires_at FROM table_sessions WHERE status = 'active'`)
        .all<SessionRow>();
      const activeTables: Record<number, TableSession> = {};
      for (const r of sessRes.results) {
        if (Date.now() <= new Date(r.expires_at).getTime()) {
          activeTables[r.table_no] = mapSession(r);
        }
      }

      const openRes = await db
        .prepare(`SELECT * FROM pos_orders WHERE status IN ('pending_accept', 'accepted_kot', 'served') ORDER BY created_at DESC LIMIT 60`)
        .all<OrderRow>();
      const historyRes = await db
        .prepare(`SELECT * FROM pos_orders WHERE status IN ('settled', 'rejected') ORDER BY created_at DESC LIMIT 30`)
        .all<OrderRow>();

      const orders = [...openRes.results, ...historyRes.results].map(mapOrder);
      return json({ nextSeq, settings, activeTables, orders, revokedSessions: [] });
    }

    if (method === 'POST' && route === 'admin/settings') {
      const body = (await request.json().catch(() => ({}))) as Partial<PosSettings>;
      const sRow = await db.prepare('SELECT * FROM pos_settings WHERE id = 1').first<SettingsRow>();
      const { settings: cur } = mapSettings(sRow);
      const next: PosSettings = {
        dineInEnabled: body.dineInEnabled ?? cur.dineInEnabled,
        pickupEnabled: body.pickupEnabled ?? cur.pickupEnabled,
        deliveryEnabled: body.deliveryEnabled ?? cur.deliveryEnabled,
        requirePickupOtp: body.requirePickupOtp ?? cur.requirePickupOtp,
        requireAdminOpenTable: body.requireAdminOpenTable ?? cur.requireAdminOpenTable,
        taxMode: body.taxMode === 'exclusive_5' || body.taxMode === 'inclusive' ? body.taxMode : cur.taxMode,
        upiId: body.upiId ? String(body.upiId).trim().slice(0, 80) : cur.upiId,
        shopPhone: body.shopPhone ? String(body.shopPhone).trim().slice(0, 24) : cur.shopPhone,
      };
      await db
        .prepare(
          `UPDATE pos_settings SET dine_in_enabled = ?, pickup_enabled = ?, delivery_enabled = ?, require_pickup_otp = ?, require_admin_open_table = ?, tax_mode = ?, upi_id = ?, shop_phone = ?, updated_at = ? WHERE id = 1`,
        )
        .bind(
          next.dineInEnabled ? 1 : 0,
          next.pickupEnabled ? 1 : 0,
          next.deliveryEnabled ? 1 : 0,
          next.requirePickupOtp ? 1 : 0,
          next.requireAdminOpenTable ? 1 : 0,
          next.taxMode,
          next.upiId,
          next.shopPhone,
          new Date().toISOString(),
        )
        .run();
      return json({ ok: true, settings: next });
    }

    if (method === 'POST' && route === 'admin/reset') {
      await db.batch([
        db.prepare('DELETE FROM pos_orders'),
        db.prepare('DELETE FROM table_sessions'),
        db
          .prepare(
            `UPDATE pos_settings SET dine_in_enabled = 1, pickup_enabled = 1, delivery_enabled = 0, require_pickup_otp = 1, require_admin_open_table = 0, tax_mode = 'inclusive', next_seq = 102, updated_at = ? WHERE id = 1`,
          )
          .bind(new Date().toISOString()),
      ]);
      await seedDemoOrder(db);
      return json({ ok: true });
    }

    // Order actions: admin/orders/:id/:action
    if (method === 'POST' && segments[1] === 'orders' && segments.length === 4) {
      const orderId = segments[2];
      const action = segments[3];
      const oRow = await db.prepare('SELECT * FROM pos_orders WHERE id = ?').bind(orderId).first<OrderRow>();
      if (!oRow) return json({ error: 'NOT_FOUND' }, 404);

      if (action === 'accept') {
        const nowIso = new Date().toISOString();
        if (oRow.mode === 'dine_in' && oRow.table_no) {
          await ensureActiveTableSession(db, oRow.table_no, oRow.customer_name);
        }
        await db
          .prepare(`UPDATE pos_orders SET status = 'accepted_kot', kot_printed_at = ? WHERE id = ?`)
          .bind(nowIso, orderId)
          .run();
        return json({ ok: true });
      }
      if (action === 'serve') {
        await db.prepare(`UPDATE pos_orders SET status = 'served' WHERE id = ?`).bind(orderId).run();
        return json({ ok: true });
      }
      if (action === 'reject') {
        await db.prepare(`UPDATE pos_orders SET status = 'rejected' WHERE id = ?`).bind(orderId).run();
        return json({ ok: true });
      }
      if (action === 'move-table') {
        const body = (await request.json().catch(() => ({}))) as { tableNo?: number };
        const newTable = Number(body.tableNo);
        if (!Number.isInteger(newTable) || newTable < 1 || newTable > 8) {
          return json({ error: 'INVALID_TABLE' }, 400);
        }
        const targetSess = await ensureActiveTableSession(db, newTable, oRow.customer_name);
        await db
          .prepare(`UPDATE pos_orders SET mode = 'dine_in', table_no = ?, table_session_id = ? WHERE id = ?`)
          .bind(newTable, targetSess.sessionId, orderId)
          .run();
        return json({ ok: true });
      }
      if (action === 'settle') {
        const body = (await request.json().catch(() => ({}))) as { paymentMethod?: PaymentMethod };
        const pm: PaymentMethod = body.paymentMethod === 'Cash' || body.paymentMethod === 'Card' ? body.paymentMethod : 'UPI';
        await db
          .prepare(`UPDATE pos_orders SET status = 'settled', settled_at = ?, payment_method = ? WHERE id = ?`)
          .bind(new Date().toISOString(), pm, orderId)
          .run();
        return json({ ok: true });
      }
      if (action === 'remove-item') {
        const body = (await request.json().catch(() => ({}))) as { index?: number; mode?: 'decrement' | 'remove' };
        const idx = Number(body.index);
        const existing = mapOrder(oRow);
        if (!Number.isInteger(idx) || idx < 0 || idx >= existing.items.length) {
          return json({ error: 'INVALID_ITEM_INDEX' }, 400);
        }
        const nextItems = existing.items.map((item) => ({ ...item }));
        if (body.mode === 'remove' || nextItems[idx].qty <= 1) {
          nextItems.splice(idx, 1);
        } else {
          nextItems[idx].qty -= 1;
        }
        if (nextItems.length === 0) {
          await db
            .prepare(
              `UPDATE pos_orders SET items_json = '[]', subtotal = 0, cgst = 0, sgst = 0, round_off = 0, grand_total = 0, status = 'rejected' WHERE id = ?`,
            )
            .bind(orderId)
            .run();
          return json({ ok: true, rejected: true });
        }
        const taxes = computeTaxBreakdown(nextItems, existing.taxMode || 'inclusive');
        await db
          .prepare(
            `UPDATE pos_orders SET items_json = ?, subtotal = ?, cgst = ?, sgst = ?, round_off = ?, grand_total = ? WHERE id = ?`,
          )
          .bind(
            JSON.stringify(nextItems),
            taxes.subtotal,
            taxes.cgst,
            taxes.sgst,
            taxes.roundOff,
            taxes.grandTotal,
            orderId,
          )
          .run();
        return json({ ok: true });
      }
    }

    // Table actions: admin/tables/:tableNo/:action
    if (method === 'POST' && segments[1] === 'tables' && segments.length === 4) {
      const tableNo = Number(segments[2]);
      const action = segments[3];
      if (!Number.isInteger(tableNo) || tableNo < 1 || tableNo > 8) {
        return json({ error: 'INVALID_TABLE' }, 400);
      }

      if (action === 'open') {
        const body = (await request.json().catch(() => ({}))) as { guestName?: string };
        await db
          .prepare(`UPDATE table_sessions SET status = 'revoked', revoked_at = ? WHERE table_no = ? AND status = 'active'`)
          .bind(new Date().toISOString(), tableNo)
          .run();
        const sess = await ensureActiveTableSession(db, tableNo, body.guestName);
        return json({ ok: true, session: sess });
      }

      if (action === 'settle') {
        const body = (await request.json().catch(() => ({}))) as { paymentMethod?: PaymentMethod };
        const pm: PaymentMethod = body.paymentMethod === 'Cash' || body.paymentMethod === 'Card' ? body.paymentMethod : 'UPI';
        const nowIso = new Date().toISOString();
        await db.batch([
          db
            .prepare(`UPDATE table_sessions SET status = 'revoked', revoked_at = ? WHERE table_no = ? AND status = 'active'`)
            .bind(nowIso, tableNo),
          db
            .prepare(
              `UPDATE pos_orders SET status = 'settled', settled_at = ?, payment_method = ? WHERE mode = 'dine_in' AND table_no = ? AND status IN ('pending_accept', 'accepted_kot', 'served')`,
            )
            .bind(nowIso, pm, tableNo),
        ]);
        return json({ ok: true });
      }
    }
  }

  return json({ error: 'NOT_FOUND' }, 404);
};
