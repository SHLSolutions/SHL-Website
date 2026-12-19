import gsap from 'gsap';
import { whatsappNumber } from '../data/site';
import { DEFAULT_POS_SETTINGS, type NapoliCartItem, type OrderMode, type PosOrder, type PosSettings } from '../data/pos-shared';
import {
  clearCustomerTableSession,
  computeTaxBreakdown,
  fetchPublicConfig,
  resolveCustomerTableSession,
  submitCustomerOrder,
  subscribePosEvents,
} from './napoli-pos';

export type { NapoliCartItem };

const STORAGE_KEY = 'napoli-crusto-cart-v1';
const LAST_ORDER_KEY = 'napoli-crusto-last-order-id';

function loadCart(): NapoliCartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(cart: NapoliCartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage errors in private mode
  }
}

export function initNapoliChrome() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Desktop tilting pizza-slice cursor
  if (!prefersReduced) {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const cursorEl = document.getElementById('pizza-cursor');
    const cursorSvg = document.getElementById('pizza-cursor-svg');
    if (canHover && cursorEl && cursorSvg) {
      cursorEl.classList.remove('hidden');
      const moveX = gsap.quickTo(cursorEl, 'left', { duration: 0.18, ease: 'power3.out' });
      const moveY = gsap.quickTo(cursorEl, 'top', { duration: 0.18, ease: 'power3.out' });
      const tiltTo = gsap.quickTo(cursorSvg, 'rotation', { duration: 0.25, ease: 'power2.out' });
      let lastX = 0;

      window.addEventListener(
        'pointermove',
        (e) => {
          cursorEl.style.opacity = '1';
          moveX(e.clientX + 14);
          moveY(e.clientY + 14);
          const vx = Math.max(-24, Math.min(24, (e.clientX - lastX) * 0.65));
          tiltTo(vx);
          lastX = e.clientX;
        },
        { passive: true },
      );

      document.addEventListener('mouseleave', () => {
        cursorEl.style.opacity = '0';
      });
    }
  }

  // 2. Shared persistent Order Bag + QR Table Session + Live POS Tracker
  let cart: NapoliCartItem[] = loadCart();
  let sessionState: Awaited<ReturnType<typeof resolveCustomerTableSession>> = { kind: 'none' };
  let publicSettings: PosSettings = { ...DEFAULT_POS_SETTINGS };
  let trackedOrder: PosOrder | null = null;
  let orderMode: OrderMode = 'dine_in';
  let otpVerified = false;
  let lastOrderId = localStorage.getItem(LAST_ORDER_KEY) || '';

  const countBadges = document.querySelectorAll('[data-cart-count]');
  const drawerSubtotalEl = document.getElementById('drawer-cart-subtotal');
  const drawerGstLabelEl = document.getElementById('drawer-gst-label');
  const drawerGstEl = document.getElementById('drawer-cart-gst');
  const drawerTotalEl = document.getElementById('drawer-cart-total');
  const cartListEl = document.getElementById('cart-items-list');
  const waSendBtn = document.getElementById('wa-send-btn') as HTMLAnchorElement | null;
  const cartModal = document.getElementById('cart-modal');

  const modeButtons = document.querySelectorAll<HTMLButtonElement>('[data-order-mode]');
  const deliveryBtn = document.getElementById('mode-delivery-btn');
  const dineInBox = document.getElementById('dine-in-box');
  const pickupBox = document.getElementById('pickup-box');
  const deliveryBox = document.getElementById('delivery-box');
  const lockedTableBanner = document.getElementById('locked-table-banner');
  const lockedTableLabel = document.getElementById('locked-table-label');
  const resetLockedTableBtn = document.getElementById('reset-locked-table-btn');
  const manualTablePicker = document.getElementById('manual-table-picker');
  const demoTableSelect = document.getElementById('demo-table-select') as HTMLSelectElement | null;

  const custNameInput = document.getElementById('cust-name-input') as HTMLInputElement | null;
  const custPhoneInput = document.getElementById('cust-phone-input') as HTMLInputElement | null;
  const custAddressInput = document.getElementById('cust-address-input') as HTMLInputElement | null;
  const custNoteInput = document.getElementById('cust-note-input') as HTMLInputElement | null;
  const verifyOtpBtn = document.getElementById('verify-otp-btn') as HTMLButtonElement | null;
  const otpStatusNote = document.getElementById('otp-status-note');
  const submitPosBtn = document.getElementById('submit-pos-order-btn') as HTMLButtonElement | null;
  const feedbackEl = document.getElementById('order-submit-feedback');

  const liveCard = document.getElementById('live-order-status-card');
  const liveOrderIdEl = document.getElementById('live-order-id');
  const liveOrderBadgeEl = document.getElementById('live-order-badge');
  const liveOrderDetailEl = document.getElementById('live-order-detail');
  const liveOrderItemsEl = document.getElementById('live-order-items');
  const liveOrderTotalEl = document.getElementById('live-order-total');
  const liveOrderAddMoreBtn = document.getElementById('live-order-add-more-btn') as HTMLButtonElement | null;
  const liveOrderLockNoteEl = document.getElementById('live-order-lock-note');

  const tableToast = document.getElementById('table-session-toast');
  const tableToastText = document.getElementById('table-session-toast-text');
  const tableToastClearBtn = document.getElementById('table-session-clear-btn');

  function showFeedback(msg: string, isError = true) {
    if (!feedbackEl) return;
    if (!msg) {
      feedbackEl.classList.add('hidden');
      feedbackEl.textContent = '';
      return;
    }
    feedbackEl.textContent = msg;
    feedbackEl.classList.remove('hidden');
    feedbackEl.className = isError
      ? 'rounded-xl border border-red-400/35 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-200'
      : 'rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200';
  }

  function syncModeUI() {
    if (!publicSettings.deliveryEnabled && orderMode === 'delivery') {
      orderMode = 'dine_in';
    }

    modeButtons.forEach((btn) => {
      const m = btn.getAttribute('data-order-mode');
      const active = m === orderMode;
      btn.className = active
        ? 'min-h-9 rounded-xl border border-amber-300 bg-amber-300/15 px-3 py-1.5 text-xs font-extrabold text-amber-200 transition-colors' +
          (m === 'delivery' ? ' col-span-2' : '')
        : 'min-h-9 rounded-xl border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-bold text-neutral-300 transition-colors hover:border-white/35' +
          (m === 'delivery' ? ' col-span-2' : '');
    });

    if (deliveryBtn) {
      deliveryBtn.classList.toggle('hidden', !publicSettings.deliveryEnabled);
    }

    dineInBox?.classList.toggle('hidden', orderMode !== 'dine_in');
    pickupBox?.classList.toggle('hidden', orderMode !== 'pickup');
    deliveryBox?.classList.toggle('hidden', orderMode !== 'delivery');

    if (sessionState.kind === 'active') {
      lockedTableBanner?.classList.remove('hidden');
      lockedTableBanner?.classList.add('flex');
      manualTablePicker?.classList.add('hidden');
      if (lockedTableLabel) {
        lockedTableLabel.textContent = `Dining at TABLE ${sessionState.table.tableNo} (${sessionState.table.label.split('·')[1]?.trim() || 'Indoor'})`;
      }
      if (tableToast && tableToastText) {
        tableToast.classList.remove('hidden');
        tableToast.classList.add('inline-flex');
        tableToastText.textContent = `Table ${sessionState.table.tableNo} QR Active`;
        if (tableToastClearBtn) tableToastClearBtn.textContent = 'Leave Table';
      }
    } else {
      lockedTableBanner?.classList.add('hidden');
      lockedTableBanner?.classList.remove('flex');
      manualTablePicker?.classList.remove('hidden');

      if (sessionState.kind === 'expired' && tableToast && tableToastText) {
        tableToast.classList.remove('hidden');
        tableToast.classList.add('inline-flex');
        tableToastText.textContent =
          sessionState.reason === 'settled'
            ? `Table ${sessionState.tableNo} bill settled — QR session ended`
            : sessionState.reason === 'table_closed'
              ? `Table ${sessionState.tableNo} is currently closed — ask staff to open`
              : `Table ${sessionState.tableNo} session timed out — scan QR again`;
        if (tableToastClearBtn) tableToastClearBtn.textContent = 'Dismiss';
      } else if (sessionState.kind === 'invalid_token' && tableToast && tableToastText) {
        tableToast.classList.remove('hidden');
        tableToast.classList.add('inline-flex');
        tableToastText.textContent = 'Invalid QR code — please scan the standee on your table';
        if (tableToastClearBtn) tableToastClearBtn.textContent = 'Dismiss';
      } else {
        tableToast?.classList.add('hidden');
        tableToast?.classList.remove('inline-flex');
      }
    }
  }

  function isOrderOpen(order: PosOrder | null): order is PosOrder {
    return Boolean(
      order && (order.status === 'pending_accept' || order.status === 'accepted_kot' || order.status === 'served'),
    );
  }

  function syncSubmitButtonLabel() {
    if (!submitPosBtn || submitPosBtn.disabled) return;
    if (isOrderOpen(trackedOrder)) {
      submitPosBtn.textContent = `Add to ${trackedOrder.id} (Same Bill) →`;
    } else {
      submitPosBtn.textContent = 'Send to Counter POS →';
    }
  }

  function syncLiveOrderCard() {
    if (!liveCard || !trackedOrder) {
      liveCard?.classList.add('hidden');
      syncSubmitButtonLabel();
      return;
    }
    const order = trackedOrder;
    liveCard.classList.remove('hidden');
    if (liveOrderIdEl) {
      const place =
        order.mode === 'dine_in' && order.tableNo
          ? `Table ${order.tableNo}`
          : order.mode === 'pickup'
            ? 'Self-Pickup'
            : 'Delivery';
      liveOrderIdEl.textContent = `${order.id} · ${place}`;
    }

    const statusMap: Record<string, { label: string; cls: string; msg: string }> = {
      pending_accept: {
        label: 'Waiting Counter Accept',
        cls: 'rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-amber-200',
        msg: 'Counter received your ticket. Oven fires as soon as staff confirms.',
      },
      accepted_kot: {
        label: 'Baking · 450°C Oven',
        cls: 'rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-emerald-200',
        msg: 'Counter accepted! Kitchen ticket printed and wood-fired dough is stretched.',
      },
      served: {
        label: 'Served',
        cls: 'rounded-full bg-sky-400/20 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-sky-200',
        msg: 'Enjoy your meal! Add desserts or drinks anytime before closing the bill.',
      },
      settled: {
        label: `Settled (${order.paymentMethod || 'Paid'})`,
        cls: 'rounded-full bg-white/15 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-neutral-200',
        msg: 'Bill settled & table QR session closed. Thank you for dining at La Pizzeria du Coin!',
      },
      rejected: {
        label: 'Rejected / Cancelled',
        cls: 'rounded-full bg-red-500/20 px-2.5 py-0.5 text-[0.68rem] font-extrabold text-red-200',
        msg: 'Please check with our counter staff regarding this order.',
      },
    };
    const info = statusMap[order.status] || statusMap.pending_accept;
    if (liveOrderBadgeEl) {
      liveOrderBadgeEl.textContent = info.label;
      liveOrderBadgeEl.className = info.cls;
    }
    if (liveOrderDetailEl) {
      liveOrderDetailEl.textContent = info.msg;
    }

    if (liveOrderItemsEl) {
      liveOrderItemsEl.textContent = '';
      order.items.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'flex items-start justify-between gap-2 text-neutral-200';
        const left = document.createElement('div');
        left.className = 'min-w-0';
        const nameEl = document.createElement('p');
        nameEl.className = 'font-bold text-white';
        nameEl.textContent = `🔒 ${item.qty}× ${item.name}`;
        left.appendChild(nameEl);
        if (item.detail) {
          const detEl = document.createElement('p');
          detEl.className = 'text-[0.65rem] text-neutral-400';
          detEl.textContent = item.detail;
          left.appendChild(detEl);
        }
        const priceEl = document.createElement('span');
        priceEl.className = 'shrink-0 font-bold text-neutral-300';
        priceEl.textContent = `₹${item.qty * item.price}`;
        row.append(left, priceEl);
        liveOrderItemsEl.appendChild(row);
      });
    }
    if (liveOrderTotalEl) {
      liveOrderTotalEl.textContent = `Bill (${order.billNo}): ₹${order.grandTotal}`;
    }
    const open = isOrderOpen(order);
    liveOrderAddMoreBtn?.classList.toggle('hidden', !open);
    liveOrderLockNoteEl?.classList.toggle('hidden', !open);
    syncSubmitButtonLabel();
  }

  function renderCart() {
    let totalQty = 0;
    const waLines: string[] = [];

    if (cartListEl) cartListEl.textContent = '';

    if (cart.length === 0) {
      if (cartListEl) {
        const empty = document.createElement('p');
        empty.className = 'rounded-2xl border border-dashed border-white/15 p-5 text-center text-xs text-neutral-400';
        empty.textContent = 'Your order bag is empty. Add pizzas, pasta, desserts, or build a custom pie.';
        cartListEl.appendChild(empty);
      }
    } else {
      cart.forEach((entry, idx) => {
        totalQty += entry.qty;
        const sub = entry.qty * entry.price;
        waLines.push(`• ${entry.qty} × ${entry.name}${entry.detail ? ` (${entry.detail})` : ''} — ₹${sub}`);

        if (cartListEl) {
          const row = document.createElement('div');
          row.className = 'flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-[#1b1b1f] p-3';

          const info = document.createElement('div');
          info.className = 'min-w-0 flex-1';
          const title = document.createElement('p');
          title.className = 'text-xs font-extrabold text-white';
          title.textContent = entry.name;
          info.appendChild(title);
          if (entry.detail) {
            const subTxt = document.createElement('p');
            subTxt.className = 'mt-0.5 text-[0.7rem] leading-snug text-neutral-400';
            subTxt.textContent = entry.detail;
            info.appendChild(subTxt);
          }
          const unitPrice = document.createElement('p');
          unitPrice.className = 'mt-1 text-xs font-bold text-amber-300';
          unitPrice.textContent = `₹${sub}`;
          info.appendChild(unitPrice);

          const controls = document.createElement('div');
          controls.className = 'flex items-center gap-1.5';
          const minus = document.createElement('button');
          minus.type = 'button';
          minus.className = 'grid h-7 w-7 place-items-center rounded-full border border-white/15 text-xs font-bold hover:border-white';
          minus.textContent = '−';
          minus.addEventListener('click', () => {
            entry.qty -= 1;
            if (entry.qty <= 0) cart.splice(idx, 1);
            saveCart(cart);
            renderCart();
          });

          const qSpan = document.createElement('span');
          qSpan.className = 'w-5 text-center text-xs font-extrabold';
          qSpan.textContent = String(entry.qty);

          const plus = document.createElement('button');
          plus.type = 'button';
          plus.className = 'grid h-7 w-7 place-items-center rounded-full border border-white/15 text-xs font-bold hover:border-white';
          plus.textContent = '+';
          plus.addEventListener('click', () => {
            entry.qty += 1;
            saveCart(cart);
            renderCart();
          });

          controls.append(minus, qSpan, plus);
          row.append(info, controls);
          cartListEl.appendChild(row);
        }
      });
    }

    const taxes = computeTaxBreakdown(cart, publicSettings.taxMode);
    countBadges.forEach((b) => (b.textContent = String(totalQty)));
    if (drawerSubtotalEl) drawerSubtotalEl.textContent = `₹${taxes.subtotal}`;
    if (drawerGstLabelEl) {
      drawerGstLabelEl.textContent =
        publicSettings.taxMode === 'exclusive_5'
          ? 'GST (5% · CGST 2.5% + SGST 2.5%)'
          : 'Taxes & Charges (Prices Inclusive)';
    }
    if (drawerGstEl) drawerGstEl.textContent = `₹${(taxes.cgst + taxes.sgst).toFixed(2)}`;
    if (drawerTotalEl) drawerTotalEl.textContent = `₹${taxes.grandTotal}`;

    const modeTag =
      orderMode === 'dine_in'
        ? sessionState.kind === 'active'
          ? `Dine-In · Table ${sessionState.table.tableNo}`
          : `Dine-In · Table ${demoTableSelect?.value || '4'}`
        : orderMode === 'pickup'
          ? 'Self-Pickup'
          : 'Home Delivery';

    const message =
      cart.length > 0
        ? `Hi La Pizzeria du Coin (${modeTag}), order:\n${waLines.join('\n')}\n\nTotal: ₹${taxes.grandTotal}`
        : 'Hi La Pizzeria du Coin, I would like to place an order.';
    if (waSendBtn) {
      waSendBtn.href = whatsappNumber
        ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
        : '#';
    }
  }

  async function refreshRemoteCustomerState(resolveUrlScan = false) {
    if (resolveUrlScan) {
      sessionState = await resolveCustomerTableSession();
    } else if (sessionState.kind === 'active') {
      sessionState = await resolveCustomerTableSession();
    }
    const cfg = await fetchPublicConfig(lastOrderId || undefined);
    publicSettings = cfg.settings;
    trackedOrder = cfg.order;
    syncModeUI();
    syncLiveOrderCard();
    renderCart();
  }

  function addItem(item: Omit<NapoliCartItem, 'qty'>) {
    const existing = cart.find((c) => c.key === item.key);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    saveCart(cart);
    renderCart();
  }

  // Event bindings
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-order-mode') as OrderMode;
      if (!m) return;
      orderMode = m;
      showFeedback('', false);
      syncModeUI();
      renderCart();
    });
  });

  demoTableSelect?.addEventListener('change', () => renderCart());

  resetLockedTableBtn?.addEventListener('click', () => {
    clearCustomerTableSession();
    sessionState = { kind: 'none' };
    syncModeUI();
    renderCart();
  });

  tableToastClearBtn?.addEventListener('click', () => {
    clearCustomerTableSession();
    sessionState = { kind: 'none' };
    syncModeUI();
    renderCart();
  });

  verifyOtpBtn?.addEventListener('click', () => {
    const phone = (custPhoneInput?.value || '').replace(/\D/g, '');
    if (phone.length < 10) {
      showFeedback('Enter a 10-digit mobile number first to simulate OTP.');
      return;
    }
    otpVerified = true;
    showFeedback('', false);
    if (verifyOtpBtn) {
      verifyOtpBtn.textContent = 'OTP Verified ✓';
      verifyOtpBtn.className =
        'shrink-0 rounded-xl border border-emerald-400 bg-emerald-500 px-3 py-2 text-[0.7rem] font-extrabold text-[#071912]';
    }
    if (otpStatusNote) {
      otpStatusNote.textContent = 'Demo OTP 4821 verified — pickup order marked trusted for kitchen.';
      otpStatusNote.className = 'text-[0.68rem] font-semibold text-emerald-300';
    }
  });

  submitPosBtn?.addEventListener('click', async () => {
    showFeedback('', false);
    if (cart.length === 0) {
      showFeedback('Add at least one item before sending to Counter POS.');
      return;
    }
    const name = custNameInput?.value.trim() || 'Guest';
    if (orderMode === 'pickup') {
      const phone = (custPhoneInput?.value || '').replace(/\D/g, '');
      if (phone.length < 10) {
        showFeedback('Please enter a 10-digit mobile number for Self-Pickup.');
        return;
      }
      if (publicSettings.requirePickupOtp && !otpVerified) {
        showFeedback('Tap "Verify OTP" first (anti-prank check for pickup orders).');
        return;
      }
    }
    if (orderMode === 'delivery' && !custAddressInput?.value.trim()) {
      showFeedback('Please enter your delivery address in Virar.');
      return;
    }

    const tableNo =
      orderMode === 'dine_in'
        ? sessionState.kind === 'active'
          ? sessionState.table.tableNo
          : Number(demoTableSelect?.value || 4)
        : undefined;

    const appendOrderId =
      isOrderOpen(trackedOrder) &&
      trackedOrder.mode === orderMode &&
      (orderMode !== 'dine_in' || trackedOrder.tableNo === tableNo)
        ? trackedOrder.id
        : undefined;

    submitPosBtn.disabled = true;
    submitPosBtn.textContent = appendOrderId ? 'Adding to bill...' : 'Sending...';
    const result = await submitCustomerOrder({
      appendOrderId,
      mode: orderMode,
      tableNo,
      tableSessionId: sessionState.kind === 'active' ? sessionState.session.sessionId : undefined,
      customerName: name,
      customerPhone: custPhoneInput?.value,
      pickupOtpVerified: orderMode === 'pickup' ? otpVerified : undefined,
      deliveryAddress: custAddressInput?.value,
      items: cart,
      note: custNoteInput?.value,
    });
    submitPosBtn.disabled = false;

    if (!result.ok) {
      syncSubmitButtonLabel();
      showFeedback(result.error);
      await refreshRemoteCustomerState(false);
      return;
    }

    lastOrderId = result.order.id;
    trackedOrder = result.order;
    localStorage.setItem(LAST_ORDER_KEY, result.order.id);

    cart = [];
    saveCart(cart);
    if (custNoteInput) custNoteInput.value = '';
    await refreshRemoteCustomerState(false);
    showFeedback(
      result.appended
        ? `Added to ${result.order.id} (Same Bill ${result.order.billNo})!`
        : `Sent ${result.order.id} to Counter Admin!`,
      false,
    );
  });

  // Quick-add buttons on Menu / Home
  document.querySelectorAll<HTMLButtonElement>('[data-add-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id') || '';
      const name = btn.getAttribute('data-name') || 'Item';
      const price = Number(btn.getAttribute('data-price') || 0);
      addItem({ key: id, name, price });

      const labelEl = btn.querySelector<HTMLElement>('[data-add-label]') ?? btn;
      const original = labelEl.textContent;
      labelEl.textContent = 'Added to Order ✓';
      setTimeout(() => {
        labelEl.textContent = original;
      }, 900);
    });
  });

  // Mobile nav dropdown toggle
  const mobileNavToggle = document.getElementById('mobile-nav-toggle');
  const mobileNavPanel = document.getElementById('mobile-nav-panel');
  const mobileIconOpen = document.getElementById('mobile-nav-icon-open');
  const mobileIconClose = document.getElementById('mobile-nav-icon-close');
  const setMobileNavOpen = (open: boolean) => {
    mobileNavPanel?.classList.toggle('hidden', !open);
    mobileIconOpen?.classList.toggle('hidden', open);
    mobileIconClose?.classList.toggle('hidden', !open);
    mobileNavToggle?.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileNavToggle?.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };
  mobileNavToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = mobileNavToggle.getAttribute('aria-expanded') === 'true';
    setMobileNavOpen(!isOpen);
  });
  mobileNavPanel?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMobileNavOpen(false));
  });
  document.addEventListener('click', (e) => {
    if (
      mobileNavPanel &&
      !mobileNavPanel.classList.contains('hidden') &&
      !mobileNavPanel.contains(e.target as Node) &&
      !mobileNavToggle?.contains(e.target as Node)
    ) {
      setMobileNavOpen(false);
    }
  });

  function openCart() {
    setMobileNavOpen(false);
    cartModal?.classList.remove('hidden');
    cartModal?.classList.add('flex');
    void refreshRemoteCustomerState(false);
  }
  function closeCart() {
    cartModal?.classList.add('hidden');
    cartModal?.classList.remove('flex');
  }

  document.getElementById('open-cart-top')?.addEventListener('click', openCart);
  document.getElementById('close-cart-btn')?.addEventListener('click', closeCart);
  liveOrderAddMoreBtn?.addEventListener('click', closeCart);
  cartModal?.addEventListener('click', (e) => {
    if (e.target === cartModal) closeCart();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (cartModal && !cartModal.classList.contains('hidden')) closeCart();
      if (mobileNavPanel && !mobileNavPanel.classList.contains('hidden')) setMobileNavOpen(false);
    }
  });

  subscribePosEvents(() => {
    void refreshRemoteCustomerState(false);
  });

  // Poll every 8s ONLY while page is visible and either drawer is open or an order/table is active
  window.setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    const isDrawerOpen = cartModal && !cartModal.classList.contains('hidden');
    const hasActiveOrder = Boolean(trackedOrder && trackedOrder.status !== 'settled' && trackedOrder.status !== 'rejected');
    if (isDrawerOpen || hasActiveOrder || sessionState.kind === 'active') {
      void refreshRemoteCustomerState(false);
    }
  }, 8000);

  renderCart();
  void refreshRemoteCustomerState(true);

  return { addItem, openCart };
}
