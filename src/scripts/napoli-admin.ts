import QRCode from 'qrcode';
import {
  DEFAULT_POS_SETTINGS,
  TABLE_CONFIGS,
  buildConsolidatedTableBill,
  type PosOrder,
  type PosState,
} from '../data/pos-shared';
import {
  acceptOrderAndFireKot,
  adminLogin,
  adminLogout,
  adminOpenTable,
  fetchAdminState,
  getBackendMode,
  markOrderServed,
  moveOrderToTable,
  rejectOrder,
  removeOrderItem,
  resetDemoPosData,
  settleSingleOrder,
  settleTableAndExpireSession,
  submitCustomerOrder,
  subscribePosEvents,
  updatePosSettings,
} from './napoli-pos';

const AUTH_UNLOCKED_KEY = 'napoli-crusto-admin-unlocked';

function playKitchenBell() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const ring = (freq: number, start: number, dur: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };

    ring(880, now, 0.32);
    ring(1174.66, now + 0.14, 0.45);
  } catch {
    // browser may block audio before first interaction
  }
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return '';
  }
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: '2-digit' });
  } catch {
    return '';
  }
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function initNapoliAdmin() {
  let soundEnabled = true;
  let activeTab: 'orders' | 'tables' | 'qrs' = 'orders';
  let currentReceiptOrder: PosOrder | null = null;
  let currentReceiptKind: 'bill' | 'kot' = 'bill';
  let qrsGenerated = false;
  let latestState: PosState = {
    nextSeq: 102,
    orders: [],
    activeTables: {},
    revokedSessions: [],
    settings: { ...DEFAULT_POS_SETTINGS },
  };
  let knownPendingIds = new Set<string>();
  let knownOrderQty = new Map<string, number>();
  let firstLoadDone = false;

  const authGate = document.getElementById('admin-auth-gate');
  const dashboardShell = document.getElementById('admin-dashboard-shell');
  const pinInput = document.getElementById('admin-pin-input') as HTMLInputElement | null;
  const authError = document.getElementById('admin-auth-error');
  const unlockBtn = document.getElementById('admin-unlock-btn') as HTMLButtonElement | null;
  const lockBtn = document.getElementById('admin-lock-btn');

  const syncBadgeEl = document.getElementById('backend-sync-badge');
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const simulateOrderBtn = document.getElementById('simulate-order-btn') as HTMLButtonElement | null;
  const resetDemoBtn = document.getElementById('reset-demo-btn');

  const pendingCountBadge = document.getElementById('pending-count-badge');
  const occupiedCountBadge = document.getElementById('occupied-count-badge');
  const todaySalesBadge = document.getElementById('today-sales-badge');

  const pendingListEl = document.getElementById('pending-orders-list');
  const activeKitchenEl = document.getElementById('active-kitchen-list');
  const tableGridEl = document.getElementById('tables-floor-grid');
  const settledHistoryEl = document.getElementById('settled-history-list');
  const qrGridEl = document.getElementById('qr-standees-grid');

  const tabBtns = document.querySelectorAll<HTMLButtonElement>('[data-admin-tab]');
  const tabPanels = document.querySelectorAll<HTMLElement>('[data-admin-panel]');

  // Settings controls
  const toggleDineIn = document.getElementById('setting-dinein') as HTMLInputElement | null;
  const togglePickup = document.getElementById('setting-pickup') as HTMLInputElement | null;
  const toggleDelivery = document.getElementById('setting-delivery') as HTMLInputElement | null;
  const togglePickupOtp = document.getElementById('setting-otp') as HTMLInputElement | null;
  const toggleStrictTable = document.getElementById('setting-strict-table') as HTMLInputElement | null;
  const toggleGstExtra = document.getElementById('setting-gst-extra') as HTMLInputElement | null;
  const upiInput = document.getElementById('setting-upi-id') as HTMLInputElement | null;

  // Receipt modal controls
  const receiptModal = document.getElementById('receipt-modal');
  const receiptCloseBtn = document.getElementById('receipt-close-btn');
  const receiptModeBillBtn = document.getElementById('receipt-mode-bill');
  const receiptModeKotBtn = document.getElementById('receipt-mode-kot');
  const receiptPrintBtn = document.getElementById('receipt-print-btn');
  const receiptPaperEl = document.getElementById('thermal-paper-sheet');

  function updateBackendBadge() {
    if (!syncBadgeEl) return;
    const mode = getBackendMode();
    syncBadgeEl.textContent = '';
    const dot = document.createElement('span');
    if (mode === 'd1') {
      syncBadgeEl.className =
        'inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[0.65rem] font-extrabold text-emerald-300';
      dot.className = 'h-1.5 w-1.5 rounded-full bg-emerald-400';
      syncBadgeEl.append(dot, document.createTextNode(' D1 Live Sync'));
    } else {
      syncBadgeEl.className =
        'inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[0.65rem] font-extrabold text-amber-200';
      dot.className = 'h-1.5 w-1.5 rounded-full bg-amber-300';
      syncBadgeEl.append(dot, document.createTextNode(' Local Preview (Bind POS_DB)'));
    }
  }

  function syncAuthVisibility() {
    const unlocked = sessionStorage.getItem(AUTH_UNLOCKED_KEY) === '1';
    authGate?.classList.toggle('hidden', unlocked);
    dashboardShell?.classList.toggle('hidden', !unlocked);
  }

  unlockBtn?.addEventListener('click', async () => {
    const val = (pinInput?.value || '').trim();
    if (unlockBtn) {
      unlockBtn.disabled = true;
      unlockBtn.textContent = 'Unlocking...';
    }
    const res = await adminLogin(val);
    if (unlockBtn) {
      unlockBtn.disabled = false;
      unlockBtn.textContent = 'Unlock Counter POS →';
    }
    if (!res.ok) {
      if (authError) {
        authError.textContent = res.error || 'Invalid Counter PIN.';
        authError.classList.remove('hidden');
      }
      return;
    }
    sessionStorage.setItem(AUTH_UNLOCKED_KEY, '1');
    authError?.classList.add('hidden');
    syncAuthVisibility();
    playKitchenBell();
    await refreshAndRender();
    if (sessionStorage.getItem(AUTH_UNLOCKED_KEY) !== '1' && authError) {
      authError.textContent = 'Session cookie was rejected or expired. Please try again.';
      authError.classList.remove('hidden');
    }
  });

  lockBtn?.addEventListener('click', async () => {
    sessionStorage.removeItem(AUTH_UNLOCKED_KEY);
    await adminLogout();
    syncAuthVisibility();
  });

  function switchTab(tab: 'orders' | 'tables' | 'qrs') {
    activeTab = tab;
    tabBtns.forEach((btn) => {
      const match = btn.getAttribute('data-admin-tab') === tab;
      btn.className = match
        ? 'rounded-xl bg-[#d94e34] px-4 py-2 text-xs font-extrabold text-white shadow-md'
        : 'rounded-xl border border-white/15 bg-[#19191d] px-4 py-2 text-xs font-bold text-neutral-300 hover:border-white/35 hover:text-white';
    });
    tabPanels.forEach((panel) => {
      panel.classList.toggle('hidden', panel.getAttribute('data-admin-panel') !== tab);
    });
    if (tab === 'qrs' && !qrsGenerated) {
      qrsGenerated = true;
      void renderQrStandees();
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-admin-tab') as 'orders' | 'tables' | 'qrs';
      if (target) switchTab(target);
    });
  });

  async function renderThermalReceipt() {
    if (!receiptPaperEl || !currentReceiptOrder) return;
    const order = currentReceiptOrder;
    const pos = latestState;
    receiptPaperEl.textContent = '';

    if (currentReceiptKind === 'kot') {
      const head = el('div', 'border-b-2 border-dashed border-black pb-2 text-center');
      head.appendChild(el('p', 'text-[11px] font-bold tracking-widest uppercase', '*** KITCHEN ORDER TICKET ***'));
      head.appendChild(
        el(
          'p',
          'mt-1 text-2xl font-black tracking-tight',
          order.mode === 'dine_in' && order.tableNo
            ? `TABLE ${order.tableNo}`
            : order.mode === 'pickup'
              ? 'SELF-PICKUP'
              : 'DELIVERY',
        ),
      );
      head.appendChild(el('p', 'mt-0.5 text-[11px]', `${order.id} · ${formatTime(order.createdAt)} · ${order.customerName}`));
      receiptPaperEl.appendChild(head);

      const list = el('div', 'space-y-2.5 border-b-2 border-dashed border-black py-3 text-left');
      order.items.forEach((item) => {
        const row = el('div', '');
        row.appendChild(el('p', 'text-sm font-black', `[ ] ${item.qty}x  ${item.name}`));
        if (item.detail) {
          item.detail.split('·').forEach((part) => {
            row.appendChild(el('p', 'pl-5 text-[11px] font-bold', `> ${part.trim()}`));
          });
        }
        list.appendChild(row);
      });
      if (order.note) {
        list.appendChild(el('p', 'mt-2 border border-black p-1.5 text-[11px] font-black', `NOTE: ${order.note}`));
      }
      receiptPaperEl.appendChild(list);

      receiptPaperEl.appendChild(
        el('p', 'pt-2 text-center text-[10px] font-bold uppercase', '450°C Wood-Fired Brick Oven · Fire Now'),
      );
      return;
    }

    // 80mm Customer Thermal Bill
    const header = el('div', 'border-b border-dashed border-black pb-2.5 text-center');
    header.appendChild(el('p', 'text-base font-black tracking-wider uppercase', 'NAPOLI CRUSTO PIZZERIA'));
    header.appendChild(el('p', 'text-[10px]', 'Wood-Fired Neapolitan Kitchen'));
    header.appendChild(el('p', 'text-[10px]', 'Virar West, Palghar, MH 401303'));
    header.appendChild(el('p', 'text-[10px]', `Ph: ${pos.settings.shopPhone} · FSSAI: 21524109000XXX`));
    receiptPaperEl.appendChild(header);

    const meta = el('div', 'space-y-0.5 border-b border-dashed border-black py-2 text-[10px]');
    const r1 = el('div', 'flex justify-between');
    r1.appendChild(el('span', 'font-bold', `Bill: ${order.billNo}`));
    r1.appendChild(el('span', '', `${formatDate(order.createdAt)} ${formatTime(order.createdAt)}`));
    const r2 = el('div', 'flex justify-between');
    const modeLabel =
      order.mode === 'dine_in' && order.tableNo
        ? `Dine-In (Table ${order.tableNo})`
        : order.mode === 'pickup'
          ? 'Self-Pickup'
          : 'Home Delivery';
    r2.appendChild(el('span', 'font-bold', modeLabel));
    r2.appendChild(el('span', '', `Guest: ${order.customerName}`));
    meta.append(r1, r2);
    receiptPaperEl.appendChild(meta);

    const th = el('div', 'flex justify-between border-b border-black py-1 text-[10px] font-black');
    th.appendChild(el('span', 'flex-1', 'ITEM'));
    th.appendChild(el('span', 'w-8 text-center', 'QTY'));
    th.appendChild(el('span', 'w-14 text-right', 'AMT'));
    receiptPaperEl.appendChild(th);

    const itemsBox = el('div', 'space-y-1.5 border-b border-dashed border-black py-2 text-[11px]');
    order.items.forEach((item) => {
      const line = el('div', 'flex justify-between font-bold');
      line.appendChild(el('span', 'flex-1 pr-1', item.name));
      line.appendChild(el('span', 'w-8 text-center', String(item.qty)));
      line.appendChild(el('span', 'w-14 text-right', `${(item.qty * item.price).toFixed(2)}`));
      itemsBox.appendChild(line);

      if (item.detail) {
        item.detail.split('·').forEach((sub) => {
          itemsBox.appendChild(el('p', 'pl-2 text-[9px] text-neutral-700', `• ${sub.trim()}`));
        });
      }
    });
    receiptPaperEl.appendChild(itemsBox);

    const totals = el('div', 'space-y-0.5 border-b border-dashed border-black py-2 text-[10px]');
    const addTotalRow = (label: string, val: string, bold = false) => {
      const r = el('div', bold ? 'flex justify-between pt-1 text-sm font-black' : 'flex justify-between');
      r.appendChild(el('span', '', label));
      r.appendChild(el('span', '', val));
      totals.appendChild(r);
    };
    addTotalRow('Subtotal', `₹${order.subtotal.toFixed(2)}`);
    if (order.cgst > 0 || order.sgst > 0) {
      addTotalRow('CGST (2.5%)', `₹${order.cgst.toFixed(2)}`);
      addTotalRow('SGST (2.5%)', `₹${order.sgst.toFixed(2)}`);
    } else {
      addTotalRow('Taxes & Charges', '₹0.00 (Incl.)');
    }
    if (order.roundOff !== 0) {
      addTotalRow('Round Off', `${order.roundOff > 0 ? '+' : ''}${order.roundOff.toFixed(2)}`);
    }
    addTotalRow('GRAND TOTAL', `₹${order.grandTotal.toFixed(2)}`, true);
    if (order.paymentMethod) {
      addTotalRow('Payment Status', `PAID via ${order.paymentMethod}`);
    }
    receiptPaperEl.appendChild(totals);

    const upiSection = el('div', 'py-2.5 text-center');
    const upiUri = `upi://pay?pa=${encodeURIComponent(pos.settings.upiId)}&pn=${encodeURIComponent('Napoli Crusto Pizzeria')}&am=${order.grandTotal}&cu=INR&tn=${encodeURIComponent(order.billNo)}`;
    upiSection.appendChild(el('p', 'text-[10px] font-black uppercase', `Scan UPI QR to Pay ₹${order.grandTotal}`));
    const qrWrap = el('div', 'my-1.5 flex justify-center');
    const qrImg = document.createElement('img');
    qrImg.alt = `UPI QR for ₹${order.grandTotal}`;
    qrImg.className = 'h-28 w-28 border border-black p-1';
    try {
      qrImg.src = await QRCode.toDataURL(upiUri, { width: 160, margin: 1 });
    } catch {
      qrImg.alt = upiUri;
    }
    qrWrap.appendChild(qrImg);
    upiSection.appendChild(qrWrap);
    upiSection.appendChild(el('p', 'text-[9px]', `UPI ID: ${pos.settings.upiId}`));
    receiptPaperEl.appendChild(upiSection);

    const footer = el('div', 'border-t border-dashed border-black pt-2 text-center text-[9px]');
    footer.appendChild(el('p', 'font-bold', 'Baked at 450°C · Thank You for Dining!'));
    footer.appendChild(el('p', 'mt-0.5 text-neutral-600', 'POS & Billing by SHL Solutions'));
    receiptPaperEl.appendChild(footer);
  }

  function openReceiptModal(order: PosOrder, kind: 'bill' | 'kot') {
    currentReceiptOrder = order;
    currentReceiptKind = kind;
    syncReceiptModeButtons();
    void renderThermalReceipt();
    receiptModal?.classList.remove('hidden');
    receiptModal?.classList.add('flex');
  }

  function syncReceiptModeButtons() {
    if (receiptModeBillBtn) {
      receiptModeBillBtn.className =
        currentReceiptKind === 'bill'
          ? 'rounded-lg bg-white px-3 py-1.5 text-xs font-extrabold text-black'
          : 'rounded-lg border border-white/20 px-3 py-1.5 text-xs font-bold text-neutral-300';
    }
    if (receiptModeKotBtn) {
      receiptModeKotBtn.className =
        currentReceiptKind === 'kot'
          ? 'rounded-lg bg-[#d94e34] px-3 py-1.5 text-xs font-extrabold text-white'
          : 'rounded-lg border border-white/20 px-3 py-1.5 text-xs font-bold text-neutral-300';
    }
  }

  receiptModeBillBtn?.addEventListener('click', () => {
    currentReceiptKind = 'bill';
    syncReceiptModeButtons();
    void renderThermalReceipt();
  });
  receiptModeKotBtn?.addEventListener('click', () => {
    currentReceiptKind = 'kot';
    syncReceiptModeButtons();
    void renderThermalReceipt();
  });
  receiptCloseBtn?.addEventListener('click', () => {
    receiptModal?.classList.add('hidden');
    receiptModal?.classList.remove('flex');
  });
  receiptPrintBtn?.addEventListener('click', () => window.print());

  function buildOrderItemsList(order: PosOrder, allowRemove = false): HTMLDivElement {
    const wrap = el('div', 'mt-2.5 space-y-1.5 rounded-xl bg-[#111114] p-3 text-xs');
    order.items.forEach((item, idx) => {
      const row = el('div', 'flex items-start justify-between gap-2');
      const left = el('div', 'min-w-0 flex-1');
      left.appendChild(el('p', 'font-extrabold text-white', `${item.qty}× ${item.name}`));
      if (item.detail) {
        left.appendChild(el('p', 'text-[0.7rem] text-amber-200/85', item.detail));
      }
      row.appendChild(left);

      const right = el('div', 'flex shrink-0 items-center gap-1.5');
      right.appendChild(el('span', 'font-bold text-neutral-300', `₹${item.qty * item.price}`));
      if (allowRemove) {
        if (item.qty > 1) {
          const decBtn = el(
            'button',
            'grid h-5 w-5 place-items-center rounded border border-white/15 bg-white/5 text-[0.7rem] font-extrabold text-neutral-200 hover:border-amber-300 hover:text-amber-200',
            '−',
          );
          decBtn.type = 'button';
          decBtn.title = 'Reduce quantity by 1';
          decBtn.addEventListener('click', async () => {
            decBtn.disabled = true;
            await removeOrderItem(order.id, idx, 'decrement');
            await refreshAndRender();
          });
          right.appendChild(decBtn);
        }
        const delBtn = el(
          'button',
          'grid h-5 w-5 place-items-center rounded border border-red-400/35 bg-red-500/10 text-[0.65rem] font-extrabold text-red-300 hover:bg-red-500/25',
          '✕',
        );
        delBtn.type = 'button';
        delBtn.title = 'Remove item from bill';
        delBtn.addEventListener('click', async () => {
          delBtn.disabled = true;
          await removeOrderItem(order.id, idx, 'remove');
          await refreshAndRender();
        });
        right.appendChild(delBtn);
      }
      row.appendChild(right);
      wrap.appendChild(row);
    });
    if (order.note) {
      wrap.appendChild(el('p', 'mt-1 border-t border-white/10 pt-1.5 text-[0.7rem] text-emerald-300', `Note: ${order.note}`));
    }
    return wrap;
  }

  function renderOrdersTab() {
    const pos = latestState;
    const pending = pos.orders.filter((o) => o.status === 'pending_accept');
    const activeKitchen = pos.orders.filter((o) => o.status === 'accepted_kot' || o.status === 'served');

    if (pendingCountBadge) pendingCountBadge.textContent = String(pending.length);

    if (pendingListEl) {
      pendingListEl.textContent = '';
      if (pending.length === 0) {
        pendingListEl.appendChild(
          el(
            'div',
            'rounded-2xl border border-dashed border-white/15 bg-[#16161a] p-6 text-center text-xs text-neutral-400',
            'No unconfirmed orders waiting. Scan a table QR from your phone or click "+ Simulate Table 4 Custom Order" above.',
          ),
        );
      } else {
        pending.forEach((order) => {
          const card = el('article', 'rounded-2xl border-2 border-amber-400/50 bg-[#1a1a1f] p-4 shadow-xl');
          const top = el('div', 'flex flex-wrap items-center justify-between gap-2');
          const placeBadge =
            order.mode === 'dine_in' && order.tableNo
              ? `TABLE ${order.tableNo}`
              : order.mode === 'pickup'
                ? 'SELF-PICKUP'
                : 'DELIVERY';
          const leftTop = el('div', 'flex flex-wrap items-center gap-2');
          leftTop.appendChild(el('span', 'rounded-full bg-amber-400 px-2.5 py-0.5 text-[0.68rem] font-black text-black', placeBadge));
          leftTop.appendChild(el('span', 'text-sm font-extrabold text-white', `${order.id} · ${order.customerName}`));
          if (order.mode === 'pickup' && order.pickupOtpVerified) {
            leftTop.appendChild(
              el('span', 'rounded-full bg-emerald-500/20 px-2 py-0.5 text-[0.65rem] font-bold text-emerald-300', 'OTP Verified ✓'),
            );
          }
          top.appendChild(leftTop);
          top.appendChild(el('span', 'text-xs font-bold text-amber-300', `${formatTime(order.createdAt)} · ₹${order.grandTotal}`));
          card.appendChild(top);

          if (order.customerPhone) {
            card.appendChild(el('p', 'mt-1 text-[0.7rem] text-neutral-400', `Phone: ${order.customerPhone}`));
          }
          if (order.deliveryAddress) {
            card.appendChild(el('p', 'mt-0.5 text-[0.7rem] text-neutral-300', `Address: ${order.deliveryAddress}`));
          }

          card.appendChild(buildOrderItemsList(order, true));

          const actions = el('div', 'mt-3 flex flex-wrap items-center gap-2');
          const acceptBtn = el(
            'button',
            'min-h-9 flex-1 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-extrabold text-[#071912] transition-colors hover:bg-emerald-400',
            '✓ Accept & Print KOT',
          );
          acceptBtn.type = 'button';
          acceptBtn.addEventListener('click', async () => {
            await acceptOrderAndFireKot(order.id);
            await refreshAndRender();
            const updated = latestState.orders.find((o) => o.id === order.id);
            if (updated) openReceiptModal(updated, 'kot');
          });

          const moveWrap = el('div', 'flex items-center gap-1 rounded-xl border border-white/15 bg-[#111114] px-2 py-1');
          const moveSel = el('select', 'bg-transparent text-[0.7rem] font-bold text-neutral-200 outline-none') as HTMLSelectElement;
          TABLE_CONFIGS.forEach((t) => {
            const opt = document.createElement('option');
            opt.value = String(t.tableNo);
            opt.textContent = `Move -> T${t.tableNo}`;
            opt.className = 'bg-[#111114] text-white';
            if (order.tableNo === t.tableNo) opt.selected = true;
            moveSel.appendChild(opt);
          });
          const moveBtn = el(
            'button',
            'rounded-lg bg-white/10 px-2 py-1 text-[0.68rem] font-extrabold text-white hover:bg-white/20',
            'Apply',
          );
          moveBtn.type = 'button';
          moveBtn.addEventListener('click', async () => {
            await moveOrderToTable(order.id, Number(moveSel.value));
            await refreshAndRender();
          });
          moveWrap.append(moveSel, moveBtn);

          const rejectBtn = el(
            'button',
            'min-h-9 rounded-xl border border-red-400/40 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-500/20',
            'Reject',
          );
          rejectBtn.type = 'button';
          rejectBtn.addEventListener('click', async () => {
            await rejectOrder(order.id);
            await refreshAndRender();
          });

          actions.append(acceptBtn, moveWrap, rejectBtn);
          card.appendChild(actions);
          pendingListEl.appendChild(card);
        });
      }
    }

    if (activeKitchenEl) {
      activeKitchenEl.textContent = '';
      if (activeKitchen.length === 0) {
        activeKitchenEl.appendChild(
          el(
            'div',
            'rounded-2xl border border-dashed border-white/15 bg-[#16161a] p-6 text-center text-xs text-neutral-400',
            'No active tickets in oven right now.',
          ),
        );
      } else {
        activeKitchen.forEach((order) => {
          const card = el('article', 'rounded-2xl border border-white/12 bg-[#17171c] p-4');
          const top = el('div', 'flex items-center justify-between gap-2');
          const label =
            order.mode === 'dine_in' && order.tableNo
              ? `Table ${order.tableNo}`
              : order.mode === 'pickup'
                ? 'Self-Pickup'
                : 'Delivery';
          top.appendChild(el('p', 'text-sm font-extrabold text-white', `${order.id} · ${label} · ${order.customerName}`));
          top.appendChild(
            el(
              'span',
              order.status === 'served'
                ? 'rounded-full bg-sky-500/20 px-2.5 py-0.5 text-[0.65rem] font-extrabold text-sky-300'
                : 'rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[0.65rem] font-extrabold text-emerald-300',
              order.status === 'served' ? 'Served' : 'Baking (KOT Fired)',
            ),
          );
          card.appendChild(top);
          card.appendChild(buildOrderItemsList(order, true));

          const rowBtns = el('div', 'mt-3 flex flex-wrap gap-2');
          if (order.status === 'accepted_kot') {
            const servedBtn = el(
              'button',
              'rounded-xl border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-xs font-extrabold text-sky-200 hover:bg-sky-500/25',
              'Mark Served',
            );
            servedBtn.type = 'button';
            servedBtn.addEventListener('click', async () => {
              await markOrderServed(order.id);
              await refreshAndRender();
            });
            rowBtns.appendChild(servedBtn);
          }

          const kotBtn = el(
            'button',
            'rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-neutral-200 hover:border-white/40',
            'View KOT',
          );
          kotBtn.type = 'button';
          kotBtn.addEventListener('click', () => openReceiptModal(order, 'kot'));
          rowBtns.appendChild(kotBtn);

          const billBtn = el(
            'button',
            'rounded-xl bg-amber-300 px-3 py-1.5 text-xs font-extrabold text-black hover:bg-amber-200',
            '80mm Bill & Settle',
          );
          billBtn.type = 'button';
          billBtn.addEventListener('click', () => {
            if (order.mode === 'dine_in' && order.tableNo) {
              const consolidated = buildConsolidatedTableBill(pos.orders, order.tableNo, pos.settings.taxMode) || order;
              openReceiptModal(consolidated, 'bill');
            } else {
              openReceiptModal(order, 'bill');
            }
          });
          rowBtns.appendChild(billBtn);

          if (order.mode !== 'dine_in') {
            const settleNow = el(
              'button',
              'rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-extrabold text-emerald-300 hover:bg-emerald-500/25',
              'Mark Paid (UPI)',
            );
            settleNow.type = 'button';
            settleNow.addEventListener('click', async () => {
              await settleSingleOrder(order.id, 'UPI');
              await refreshAndRender();
            });
            rowBtns.appendChild(settleNow);
          }

          card.appendChild(rowBtns);
          activeKitchenEl.appendChild(card);
        });
      }
    }
  }

  function renderTablesTab() {
    const pos = latestState;
    const occupiedCount = Object.keys(pos.activeTables).length;
    if (occupiedCountBadge) occupiedCountBadge.textContent = `${occupiedCount}/8`;

    const settledTotal = pos.orders.filter((o) => o.status === 'settled').reduce((sum, o) => sum + o.grandTotal, 0);
    if (todaySalesBadge) todaySalesBadge.textContent = `₹${settledTotal}`;

    if (tableGridEl) {
      tableGridEl.textContent = '';
      TABLE_CONFIGS.forEach((t) => {
        const activeSess = pos.activeTables[t.tableNo];
        const bill = buildConsolidatedTableBill(pos.orders, t.tableNo, pos.settings.taxMode);
        const isOccupied = Boolean(activeSess || bill);

        const card = el(
          'article',
          isOccupied
            ? 'flex flex-col justify-between rounded-2xl border-2 border-amber-300/60 bg-[#1a1916] p-4 shadow-lg'
            : 'flex flex-col justify-between rounded-2xl border border-white/10 bg-[#16161a] p-4',
        );

        const head = el('div', 'flex items-start justify-between gap-2');
        const titleBox = el('div', '');
        titleBox.appendChild(el('p', 'text-base font-extrabold text-white', `Table ${t.tableNo}`));
        titleBox.appendChild(
          el('p', 'text-[0.7rem] text-neutral-400', `${t.label.split('·')[1]?.trim() || ''} · ${t.seats} seats`),
        );
        head.appendChild(titleBox);
        head.appendChild(
          el(
            'span',
            isOccupied
              ? 'rounded-full bg-amber-300 px-2.5 py-0.5 text-[0.65rem] font-black text-black'
              : 'rounded-full bg-white/10 px-2.5 py-0.5 text-[0.65rem] font-bold text-neutral-400',
            isOccupied ? 'Seated' : 'Available',
          ),
        );
        card.appendChild(head);

        const body = el('div', 'my-3 space-y-1 text-xs');
        if (isOccupied) {
          body.appendChild(
            el('p', 'font-semibold text-neutral-200', `Guest: ${activeSess?.guestName || bill?.customerName || 'Walk-in'}`),
          );
          if (bill) {
            body.appendChild(
              el('p', 'text-lg font-extrabold text-amber-300', `₹${bill.grandTotal} (${bill.items.reduce((s, i) => s + i.qty, 0)} items)`),
            );
          } else {
            body.appendChild(el('p', 'text-neutral-400', 'Table open · waiting for first order'));
          }
          if (activeSess) {
            body.appendChild(el('p', 'font-mono text-[0.65rem] text-neutral-400', `Session: ${activeSess.sessionId}`));
          }
        } else {
          body.appendChild(el('p', 'text-neutral-500', 'No active session. Ready for next QR scan.'));
        }
        card.appendChild(body);

        const footer = el('div', 'flex flex-wrap gap-1.5');
        if (isOccupied) {
          if (bill) {
            const billBtn = el(
              'button',
              'flex-1 rounded-xl bg-white px-2.5 py-1.5 text-[0.7rem] font-extrabold text-black hover:bg-amber-200',
              '80mm Bill',
            );
            billBtn.type = 'button';
            billBtn.addEventListener('click', () => openReceiptModal(bill, 'bill'));
            footer.appendChild(billBtn);
          }

          const doneUpi = el(
            'button',
            'flex-1 rounded-xl bg-emerald-500 px-2.5 py-1.5 text-[0.7rem] font-extrabold text-[#071912] hover:bg-emerald-400',
            'Done · UPI',
          );
          doneUpi.type = 'button';
          doneUpi.addEventListener('click', async () => {
            await settleTableAndExpireSession(t.tableNo, 'UPI');
            await refreshAndRender();
          });

          const doneCash = el(
            'button',
            'rounded-xl border border-emerald-400/40 px-2.5 py-1.5 text-[0.7rem] font-bold text-emerald-300 hover:bg-emerald-500/20',
            'Cash',
          );
          doneCash.type = 'button';
          doneCash.addEventListener('click', async () => {
            await settleTableAndExpireSession(t.tableNo, 'Cash');
            await refreshAndRender();
          });

          footer.append(doneUpi, doneCash);
        } else {
          const openBtn = el(
            'button',
            'w-full rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-neutral-200 hover:border-amber-300 hover:text-amber-200',
            'Open Table Session',
          );
          openBtn.type = 'button';
          openBtn.addEventListener('click', async () => {
            await adminOpenTable(t.tableNo);
            await refreshAndRender();
          });
          footer.appendChild(openBtn);
        }
        card.appendChild(footer);
        tableGridEl.appendChild(card);
      });
    }

    if (settledHistoryEl) {
      settledHistoryEl.textContent = '';
      const settled = pos.orders.filter((o) => o.status === 'settled');
      if (settled.length === 0) {
        settledHistoryEl.appendChild(
          el('p', 'text-xs text-neutral-500', 'Click "Done · UPI" on Table 2 above to generate a settled bill & expire its QR session.'),
        );
      } else {
        settled.forEach((o) => {
          const row = el('div', 'flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#151519] px-3.5 py-2.5 text-xs');
          const label = o.mode === 'dine_in' && o.tableNo ? `Table ${o.tableNo}` : o.mode;
          row.appendChild(el('span', 'font-bold text-white', `${o.billNo} · ${label} · ${o.customerName}`));
          const right = el('div', 'flex items-center gap-3');
          right.appendChild(el('span', 'font-extrabold text-emerald-300', `₹${o.grandTotal} (${o.paymentMethod || 'Paid'})`));
          const printBtn = el('button', 'rounded-lg border border-white/20 px-2.5 py-1 text-[0.68rem] font-bold text-neutral-200 hover:border-white', 'Reprint 80mm');
          printBtn.type = 'button';
          printBtn.addEventListener('click', () => openReceiptModal(o, 'bill'));
          right.appendChild(printBtn);
          row.appendChild(right);
          settledHistoryEl.appendChild(row);
        });
      }
    }
  }

  async function renderQrStandees() {
    if (!qrGridEl) return;
    qrGridEl.textContent = '';
    const origin = window.location.origin;

    for (const t of TABLE_CONFIGS) {
      const scanPath = `/demos/pizza-shop/menu?t=${t.token}`;
      const fullUrl = `${origin}${scanPath}`;

      const card = el('div', 'flex flex-col items-center rounded-2xl border border-white/12 bg-[#17171c] p-4 text-center');
      card.appendChild(el('p', 'text-sm font-extrabold text-white', t.label));
      card.appendChild(el('p', 'font-mono text-[0.68rem] text-amber-300', `Token: ${t.token}`));

      const qrImg = document.createElement('img');
      qrImg.alt = `QR code for Table ${t.tableNo}`;
      qrImg.className = 'my-3 h-32 w-32 rounded-xl bg-white p-2 shadow-md';
      try {
        qrImg.src = await QRCode.toDataURL(fullUrl, { width: 220, margin: 1 });
      } catch {
        qrImg.alt = fullUrl;
      }
      card.appendChild(qrImg);

      const testLink = document.createElement('a');
      testLink.href = scanPath;
      testLink.target = '_blank';
      testLink.rel = 'noopener noreferrer';
      testLink.className = 'mt-1 inline-flex rounded-full bg-white px-3 py-1.5 text-[0.7rem] font-extrabold text-black hover:bg-amber-200';
      testLink.textContent = `Simulate Scan T${t.tableNo} ↗`;
      card.appendChild(testLink);

      qrGridEl.appendChild(card);
    }
  }

  function syncSettingsUI() {
    const { settings } = latestState;
    if (toggleDineIn) toggleDineIn.checked = settings.dineInEnabled;
    if (togglePickup) togglePickup.checked = settings.pickupEnabled;
    if (toggleDelivery) toggleDelivery.checked = settings.deliveryEnabled;
    if (togglePickupOtp) togglePickupOtp.checked = settings.requirePickupOtp;
    if (toggleStrictTable) toggleStrictTable.checked = settings.requireAdminOpenTable;
    if (toggleGstExtra) toggleGstExtra.checked = settings.taxMode === 'exclusive_5';
    if (upiInput && document.activeElement !== upiInput) upiInput.value = settings.upiId;
  }

  toggleDineIn?.addEventListener('change', async () => {
    await updatePosSettings({ dineInEnabled: toggleDineIn.checked });
    await refreshAndRender();
  });
  togglePickup?.addEventListener('change', async () => {
    await updatePosSettings({ pickupEnabled: togglePickup.checked });
    await refreshAndRender();
  });
  toggleDelivery?.addEventListener('change', async () => {
    await updatePosSettings({ deliveryEnabled: toggleDelivery.checked });
    await refreshAndRender();
  });
  togglePickupOtp?.addEventListener('change', async () => {
    await updatePosSettings({ requirePickupOtp: togglePickupOtp.checked });
    await refreshAndRender();
  });
  toggleStrictTable?.addEventListener('change', async () => {
    await updatePosSettings({ requireAdminOpenTable: toggleStrictTable.checked });
    await refreshAndRender();
  });
  toggleGstExtra?.addEventListener('change', async () => {
    await updatePosSettings({ taxMode: toggleGstExtra.checked ? 'exclusive_5' : 'inclusive' });
    await refreshAndRender();
  });
  upiInput?.addEventListener('change', async () => {
    await updatePosSettings({ upiId: upiInput.value.trim() || 'napolicrusto.virar@okaxis' });
    await refreshAndRender();
  });

  soundToggleBtn?.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    if (soundToggleBtn) {
      soundToggleBtn.textContent = soundEnabled ? '🔔 Bell: ON' : '🔕 Bell: OFF';
    }
    if (soundEnabled) playKitchenBell();
  });

  simulateOrderBtn?.addEventListener('click', async () => {
    if (simulateOrderBtn) simulateOrderBtn.disabled = true;
    await submitCustomerOrder({
      mode: 'dine_in',
      tableNo: 4,
      customerName: 'Rohan (Table 4 Demo)',
      note: 'Make crust extra charred please',
      items: [
        {
          key: 'custom-demo-4',
          name: 'Custom Neapolitan (Medium 12")',
          detail: 'Sauce: San Marzano Classic · Toppings: Fior di Latte, Smoked Pepperoni, Fresh Basil, Hot Honey',
          price: 625,
          qty: 1,
        },
        {
          key: 'garlic-knots',
          name: 'Rosemary Garlic Knots',
          price: 215,
          qty: 1,
        },
      ],
    });
    if (simulateOrderBtn) simulateOrderBtn.disabled = false;
    switchTab('orders');
    await refreshAndRender();
  });

  resetDemoBtn?.addEventListener('click', async () => {
    await resetDemoPosData();
    firstLoadDone = false;
    knownPendingIds.clear();
    knownOrderQty.clear();
    await refreshAndRender();
  });

  async function refreshAndRender() {
    if (sessionStorage.getItem(AUTH_UNLOCKED_KEY) !== '1') return;
    const res = await fetchAdminState();
    updateBackendBadge();
    if (res.unauthorized) {
      sessionStorage.removeItem(AUTH_UNLOCKED_KEY);
      syncAuthVisibility();
      return;
    }
    latestState = res.state;

    const currentPendingIds = new Set(
      latestState.orders.filter((o) => o.status === 'pending_accept').map((o) => o.id),
    );
    const currentOrderQty = new Map<string, number>();
    latestState.orders.forEach((o) => {
      if (o.status === 'pending_accept' || o.status === 'accepted_kot' || o.status === 'served') {
        currentOrderQty.set(
          o.id,
          o.items.reduce((s, item) => s + item.qty, 0),
        );
      }
    });
    if (firstLoadDone) {
      let hasNewActivity = false;
      currentPendingIds.forEach((id) => {
        if (!knownPendingIds.has(id)) hasNewActivity = true;
      });
      currentOrderQty.forEach((qty, id) => {
        const prev = knownOrderQty.get(id);
        if (prev !== undefined && qty > prev) hasNewActivity = true;
      });
      if (hasNewActivity && soundEnabled) playKitchenBell();
    }
    knownPendingIds = currentPendingIds;
    knownOrderQty = currentOrderQty;
    firstLoadDone = true;

    renderOrdersTab();
    renderTablesTab();
    syncSettingsUI();
  }

  subscribePosEvents(() => {
    void refreshAndRender();
  });

  // Visibility-aware D1 polling (only when unlocked & Admin tab is open/visible)
  window.setInterval(() => {
    if (document.visibilityState === 'visible' && sessionStorage.getItem(AUTH_UNLOCKED_KEY) === '1') {
      void refreshAndRender();
    }
  }, 4000);

  syncAuthVisibility();
  switchTab('orders');
  void refreshAndRender();
}
