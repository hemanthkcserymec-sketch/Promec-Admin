import fs from 'node:fs';
import path from 'node:path';

const GIG_DIR =
  process.env.GIG_WORKERS_DIR || 'C:\\Users\\balar\\Desktop\\GIG_Workers page';
const AMEC_DIR =
  process.env.AMEC_AQUAFORCE_DIR ||
  'C:\\Users\\balar\\Downloads\\amec-aquaforce-nextjs';

interface EnvMap {
  [key: string]: string;
}

function parseEnvFile(filePath: string): EnvMap {
  const out: EnvMap = {};
  if (!fs.existsSync(filePath)) return out;
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^([A-Za-z0-9_]+)\s*=\s*(.*)$/);
    if (match) {
      out[match[1]] = match[2].replace(/^["']|["']$/g, '').trim();
    }
  }
  return out;
}

function loadEnvs(): { envAmec: EnvMap; envGig: EnvMap } {
  const localAmec = parseEnvFile(path.join(AMEC_DIR, '.env.local'));
  const localGig = parseEnvFile(path.join(GIG_DIR, '.env.local'));

  const envAmec: EnvMap = {
    ...localAmec,
    ...(process.env.AMEC_SUPABASE_URL
      ? { NEXT_PUBLIC_SUPABASE_URL: process.env.AMEC_SUPABASE_URL }
      : {}),
    ...(process.env.AMEC_SUPABASE_SERVICE_ROLE_KEY
      ? { SUPABASE_SERVICE_ROLE_KEY: process.env.AMEC_SUPABASE_SERVICE_ROLE_KEY }
      : {}),
    ...(process.env.DELHIVERY_API_TOKEN
      ? { DELHIVERY_API_TOKEN: process.env.DELHIVERY_API_TOKEN }
      : {}),
    ...(process.env.RAZORPAY_KEY_ID
      ? { RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID }
      : {}),
    ...(process.env.RAZORPAY_KEY_SECRET
      ? { RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET }
      : {}),
  };

  const envGig: EnvMap = {
    ...localGig,
    ...(process.env.GIG_SUPABASE_URL
      ? { NEXT_PUBLIC_SUPABASE_URL: process.env.GIG_SUPABASE_URL }
      : {}),
    ...(process.env.GIG_SUPABASE_SERVICE_ROLE_KEY
      ? { SUPABASE_SERVICE_ROLE_KEY: process.env.GIG_SUPABASE_SERVICE_ROLE_KEY }
      : {}),
    ...(process.env.DELHIVERY_API_TOKEN
      ? { DELHIVERY_API_TOKEN: process.env.DELHIVERY_API_TOKEN }
      : {}),
    ...(process.env.RAZORPAY_KEY_ID
      ? { RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID }
      : {}),
    ...(process.env.RAZORPAY_KEY_SECRET
      ? { RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET }
      : {}),
  };

  return { envAmec, envGig };
}

function formatDate(iso?: string | number | null): string {
  if (!iso) return '—';
  const d =
    typeof iso === 'number'
      ? new Date(iso > 1e12 ? iso : iso * 1000)
      : new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

function formatShortDateTime(iso?: string | number | null): string {
  if (!iso) return '—';
  const d =
    typeof iso === 'number'
      ? new Date(iso > 1e12 ? iso : iso * 1000)
      : new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const datePart = d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  });
  const timePart = d
    .toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    })
    .toLowerCase();
  return `${datePart} · ${timePart}`;
}

function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return '₹0';
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function formatPhone(raw?: string | null): string {
  const digits = String(raw || '').replace(/\D/g, '').slice(-10);
  if (digits.length !== 10) return raw ? String(raw) : '—';
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

async function fetchSupabaseTable(
  env: EnvMap,
  table: string,
  orderBy = 'created_at.desc'
): Promise<any[]> {
  const url = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL;
  const key =
    env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const query = orderBy ? `?select=*&order=${orderBy}` : '?select=*';
    const res = await fetch(`${url}/rest/v1/${table}${query}`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Range: '0-999',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function fetchDelhiveryBatch(
  waybills: string[],
  token?: string
): Promise<Map<string, any>> {
  const map = new Map<string, any>();
  const clean = Array.from(
    new Set(
      waybills
        .map((w) => String(w || '').trim())
        .filter((w) => w && w !== 'AUTO_GENERATED' && w !== 'Unavailable')
    )
  );
  if (!clean.length || !token) return map;

  for (let i = 0; i < clean.length; i += 25) {
    const chunk = clean.slice(i, i + 25);
    try {
      const res = await fetch(
        `https://track.delhivery.com/api/v1/packages/json/?waybill=${encodeURIComponent(
          chunk.join(',')
        )}&token=${encodeURIComponent(token)}`,
        {
          headers: { Authorization: `Token ${token}` },
          signal: AbortSignal.timeout(6000),
        }
      );
      if (!res.ok) continue;
      const json = (await res.json()) as { ShipmentData?: any[] };
      const shipments = Array.isArray(json?.ShipmentData)
        ? json.ShipmentData
        : [];
      for (const entry of shipments) {
        const pkg = entry?.Shipment;
        if (pkg?.AWB) {
          map.set(String(pkg.AWB).trim(), pkg);
        }
      }
    } catch {
      // Ignore individual Delhivery batch timeout
    }
  }
  return map;
}

async function fetchRazorpayRefunds(env: EnvMap): Promise<any[]> {
  const keyId = env.RAZORPAY_KEY_ID || env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return [];
  try {
    const auth =
      'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/refunds?count=50', {
      headers: { Authorization: auth },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: any[] };
    return Array.isArray(data?.items) ? data.items : [];
  } catch {
    return [];
  }
}

function readLocalProfiles(dir: string): any[] {
  const filePath = path.join(dir, 'data', 'profiles.json');
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapOrderStatus(
  rawStatus: string,
  delhiveryPkg?: any
): 'Processing' | 'In transit' | 'Completed' | 'Cancelled' | 'Pending payment' {
  const st = String(rawStatus || '').toLowerCase();
  if (st === 'cancelled' || st === 'refunded') return 'Cancelled';
  if (st === 'pending_payment') return 'Pending payment';
  if (st === 'delivered') return 'Completed';

  const dlvStatus = String(delhiveryPkg?.Status?.Status || '').toLowerCase();
  const dlvType = String(delhiveryPkg?.Status?.StatusType || '').toUpperCase();
  if (dlvStatus.includes('delivered') || dlvType === 'DL') return 'Completed';
  if (
    st === 'shipped' ||
    dlvStatus.includes('transit') ||
    dlvStatus.includes('dispatched') ||
    dlvStatus.includes('out for delivery') ||
    dlvStatus.includes('reached')
  ) {
    return 'In transit';
  }
  return 'Processing';
}

function mapPaymentMode(orderRow: any): string {
  const pay = orderRow.payment || {};
  const mode = String(pay.mode || pay.method || '').toUpperCase();
  if (mode === 'UPI') return 'UPI';
  if (mode === 'CARD') return 'Card';
  if (mode === 'EMI') return 'EMI';
  if (mode === 'NETBANKING') return 'Netbanking';
  if (mode === 'COD_ADVANCE') return 'COD Advance';
  if (mode === 'FULL_ONLINE') return 'Online';
  return mode || 'Online';
}

export async function fetchAllLiveData() {
  const { envAmec, envGig } = loadEnvs();

  const [
    amecOrdersRaw,
    gigOrdersRaw,
    amecDisputesRaw,
    gigDisputesRaw,
    amecTicketsRaw,
    gigTicketsRaw,
    gigProfilesRaw,
    rzpRefundsAmec,
    rzpRefundsGig,
  ] = await Promise.all([
    fetchSupabaseTable(envAmec, 'promec_orders'),
    fetchSupabaseTable(envGig, 'promec_orders'),
    fetchSupabaseTable(envAmec, 'promec_disputes'),
    fetchSupabaseTable(envGig, 'promec_disputes'),
    fetchSupabaseTable(envAmec, 'promec_support_tickets'),
    fetchSupabaseTable(envGig, 'promec_support_tickets'),
    fetchSupabaseTable(envGig, 'promec_profiles', 'updated_at.desc'),
    fetchRazorpayRefunds(envAmec),
    fetchRazorpayRefunds(envGig),
  ]);

  const orderMap = new Map<string, { row: any; source: 'AMEC' | 'GIG' }>();
  for (const r of amecOrdersRaw) {
    if (r?.id && r.order_status !== 'sequence_lock') {
      orderMap.set(r.id, { row: r, source: 'AMEC' });
    }
  }
  for (const r of gigOrdersRaw) {
    if (r?.id && r.order_status !== 'sequence_lock' && !orderMap.has(r.id)) {
      orderMap.set(r.id, { row: r, source: 'GIG' });
    }
  }

  const allMergedRows = Array.from(orderMap.values()).sort(
    (a, b) =>
      new Date(b.row.created_at || 0).getTime() -
      new Date(a.row.created_at || 0).getTime()
  );

  const waybillsToTrack = allMergedRows
    .filter(({ row }) => row.order_status !== 'pending_payment')
    .map(({ row }) => row.fulfillment?.waybill)
    .filter(Boolean);
  const delhiveryToken =
    envGig.DELHIVERY_API_TOKEN || envAmec.DELHIVERY_API_TOKEN;
  const delhiveryMap = await fetchDelhiveryBatch(
    waybillsToTrack,
    delhiveryToken
  );

  const disputeMap = new Map<string, { row: any; source: 'AMEC' | 'GIG' }>();
  for (const d of amecDisputesRaw) {
    if (d?.id) disputeMap.set(d.id, { row: d, source: 'AMEC' });
  }
  for (const d of gigDisputesRaw) {
    if (d?.id && !disputeMap.has(d.id)) {
      disputeMap.set(d.id, { row: d, source: 'GIG' });
    }
  }
  const allDisputes = Array.from(disputeMap.values()).sort(
    (a, b) =>
      new Date(b.row.created_at || 0).getTime() -
      new Date(a.row.created_at || 0).getTime()
  );

  const cancelledOrderIds = new Set(
    allDisputes
      .filter(
        ({ row }) =>
          String(row.id).startsWith('PROMEC-CNC-') ||
          String(row.reason_label || '').toLowerCase().includes('cancellation')
      )
      .map(({ row }) => row.order_id)
  );

  const orders = allMergedRows.map(({ row, source }) => {
    const rawOrder = row.raw_order || {};
    const cust = row.customer || rawOrder.customer || {};
    const items =
      Array.isArray(row.items) && row.items.length
        ? row.items
        : rawOrder.items || [];
    const item0 = items[0] || {};
    const pricing = row.pricing || rawOrder.pricing || {};
    const payment = row.payment || rawOrder.payment || {};
    const fulfillment = row.fulfillment || rawOrder.fulfillment || {};

    const waybill = String(fulfillment.waybill || '').trim();
    const dlvPkg = waybill ? delhiveryMap.get(waybill) : undefined;
    const status = mapOrderStatus(row.order_status, dlvPkg);

    const totalNum =
      Number(pricing.finalTotalInINR) ||
      Number(item0.totalAmountInINR) ||
      Math.round(Number(payment.amountRequiredInPaise || 0) / 100) ||
      0;

    const payMode = mapPaymentMode(row);
    const payCaptured =
      payment.status === 'captured' || Number(payment.amountPaidInPaise || 0) > 0;
    const paymentStatus =
      payment.status === 'refunded'
        ? 'Refunded'
        : payCaptured
        ? 'Paid'
        : 'Pending';

    const addressParts = [
      cust.shippingAddress,
      cust.city || row.customer_city,
      cust.state || row.customer_state,
      cust.pincode || row.customer_pincode,
    ].filter(Boolean);

    const dlvStatusText = dlvPkg?.Status?.Status || '';
    const dlvScans: any[] = Array.isArray(dlvPkg?.Scans) ? dlvPkg.Scans : [];

    const timeline = [];
    timeline.push({
      title: 'Order placed',
      subtitle: formatShortDateTime(row.created_at),
      state: 'done' as const,
    });

    if (payCaptured) {
      timeline.push({
        title: 'Payment captured',
        subtitle: formatShortDateTime(payment.capturedAt || row.created_at),
        state: 'done' as const,
      });
    }

    if (status === 'Cancelled') {
      timeline.push({
        title: 'Order cancelled',
        subtitle: formatShortDateTime(
          row.cancellation?.cancelledAt || row.updated_at
        ),
        state: 'muted' as const,
      });
    } else if (status === 'Completed') {
      timeline.push({
        title: 'Delivered',
        subtitle: formatShortDateTime(
          dlvPkg?.Status?.StatusDateTime || row.updated_at
        ),
        state: 'done' as const,
        badge: 'Complete',
      });
    } else if (status === 'In transit') {
      timeline.push({
        title: dlvStatusText || 'Shipment in transit',
        subtitle: dlvPkg?.Status?.StatusDateTime
          ? formatShortDateTime(dlvPkg.Status.StatusDateTime)
          : 'Current status',
        state: 'current' as const,
        badge: 'Current',
      });
    } else if (status === 'Pending payment') {
      timeline.push({
        title: 'Awaiting payment',
        subtitle: 'Checkout initiated',
        state: 'current' as const,
        badge: 'Pending',
      });
    } else {
      timeline.push({
        title: dlvStatusText
          ? `Shipment · ${dlvStatusText}`
          : waybill
          ? 'Manifested · Awaiting pickup'
          : 'Preparing shipment',
        subtitle: dlvPkg?.Status?.StatusDateTime
          ? formatShortDateTime(dlvPkg.Status.StatusDateTime)
          : formatShortDateTime(row.updated_at),
        state: 'current' as const,
        badge: 'Current',
      });
    }

    const drawerTimeline = [...timeline].reverse().map((t, idx) => ({
      label: t.title,
      time: t.subtitle,
      active: idx === 0,
    }));

    return {
      id: row.id,
      invoiceNumber: rawOrder.invoiceNumber || payment.invoiceNumber || undefined,
      source: source === 'AMEC' ? 'Retail (AMEC)' : 'GIG Workers',
      customer: row.customer_name || cust.fullName || 'Customer',
      phone: formatPhone(row.customer_phone || cust.phone),
      email: row.customer_email || cust.email || '—',
      product: item0.productName || 'AquaForce 1400',
      sku: item0.variantName || item0.variantId || 'AF-1400',
      qty: Number(item0.quantity || 1),
      orderedOn: formatDate(row.created_at),
      createdAtIso: row.created_at,
      total: formatINR(totalNum),
      totalNum,
      status,
      deliveryAddress: addressParts.length
        ? addressParts.join(', ')
        : 'Unavailable',
      deliveryNote:
        status === 'Completed'
          ? `Delivered ${formatShortDateTime(
              dlvPkg?.Status?.StatusDateTime || row.updated_at
            )}`
          : dlvStatusText
          ? `Delhivery: ${dlvStatusText}${
              dlvPkg?.Destination ? ` · ${dlvPkg.Destination}` : ''
            }`
          : status === 'Cancelled'
          ? `Cancelled ${formatDate(
              row.cancellation?.cancelledAt || row.updated_at
            )}`
          : 'Carrier handoff pending',
      carrier:
        fulfillment.courier ||
        (waybill && waybill !== 'AUTO_GENERATED'
          ? 'Delhivery'
          : 'Assigned on dispatch'),
      trackingNumber: waybill || 'Label being prepared',
      paymentStatus,
      paymentMethod: payMode,
      paymentDrawerLabel: payCaptured
        ? `Paid via ${payMode}`
        : `${payMode} (Pending)`,
      refundStatus: row.refund ? row.refund.status || 'Processed' : 'None',
      razorpayPaymentId: payment.razorpayPaymentId || null,
      hasCancellation:
        Boolean(row.cancellation) || cancelledOrderIds.has(row.id),
      timeline,
      drawerTimeline,
      scansCount: dlvScans.length,
    };
  });

  const cancellationsMap = new Map<string, any>();
  for (const { row, source } of allDisputes) {
    const isCancel =
      String(row.id).startsWith('PROMEC-CNC-') ||
      String(row.reason_label || '').toLowerCase().includes('cancellation');
    if (!isCancel) continue;
    const linkedOrder = orderMap.get(row.order_id)?.row;
    const paidPaise = Number(linkedOrder?.payment?.amountPaidInPaise || 0);
    const totalInr =
      Number(linkedOrder?.pricing?.finalTotalInINR) ||
      Math.round(paidPaise / 100);
    const reasonText =
      linkedOrder?.cancellation?.reason ||
      (row.description || '').match(/Reason:\s*([^.]+)/i)?.[1] ||
      row.reason_label ||
      'Customer cancellation';

    const statusLabel =
      row.status === 'resolved' || row.status === 'approved'
        ? 'Approved'
        : row.status === 'rejected' || row.status === 'declined'
        ? 'Declined'
        : 'Awaiting review';

    cancellationsMap.set(row.order_id, {
      id: row.id,
      orderId: row.order_id,
      source: source === 'AMEC' ? 'Retail (AMEC)' : 'GIG Workers',
      customer: row.customer_name || row.customer?.fullName || 'Customer',
      reason: reasonText,
      shipmentStatus: linkedOrder?.fulfillment?.waybill
        ? `AWB ${linkedOrder.fulfillment.waybill}`
        : 'Halted pre-dispatch',
      paymentLabel:
        paidPaise > 0
          ? `${formatINR(Math.round(paidPaise / 100))} captured`
          : `${formatINR(totalInr)} (Pending capture)`,
      status: statusLabel,
      submittedAt: `${
        source === 'AMEC' ? 'Retail portal' : 'GIG portal'
      } · ${formatShortDateTime(row.created_at)}`,
      internalNote: row.resolution_notes || 'Visible to staff only',
    });
  }
  const cancellations = Array.from(cancellationsMap.values());

  const paymentIdToOrder = new Map<string, any>();
  for (const o of orders) {
    if (o.razorpayPaymentId) {
      paymentIdToOrder.set(o.razorpayPaymentId, o);
    }
  }
  const refundMap = new Map<string, any>();
  for (const rf of [...rzpRefundsAmec, ...rzpRefundsGig]) {
    if (!rf?.id || refundMap.has(rf.id)) continue;
    const matchedOrder = paymentIdToOrder.get(rf.payment_id);
    const amtInr = Math.round(Number(rf.amount || 0) / 100);
    refundMap.set(rf.id, {
      id: rf.id,
      orderId: matchedOrder?.id || rf.payment_id,
      customer: matchedOrder?.customer || 'Razorpay Customer',
      amount: formatINR(amtInr),
      destination: 'Original payment method',
      status:
        rf.status === 'processed'
          ? 'Completed'
          : rf.status === 'pending'
          ? 'Pending confirmation'
          : 'Ready to initiate',
      createdAt: `Razorpay · ${formatShortDateTime(rf.created_at)}`,
      internalNote: `Payment ID: ${rf.payment_id}`,
      reason: rf.notes?.reason || 'Refund processed',
    });
  }
  const refunds = Array.from(refundMap.values());

  const nonCancelDisputes = allDisputes.filter(
    ({ row }) =>
      !String(row.id).startsWith('PROMEC-CNC-') &&
      !String(row.reason_label || '').toLowerCase().includes('cancellation')
  );

  const claims = nonCancelDisputes.map(({ row, source }) => ({
    id: row.id,
    source: source === 'AMEC' ? 'Retail (AMEC)' : 'GIG Workers',
    customer: row.customer_name || row.customer?.fullName || 'Customer',
    originalOrder: row.order_id,
    warrantyCoverage: 'Active',
    issueSummary: row.reason_label || row.reason || 'Warranty / DOA claim',
    evidence:
      row.description && row.description.trim() !== '.'
        ? row.description
        : Array.isArray(row.attachment_names) && row.attachment_names.length
        ? `${row.attachment_names.length} attachment(s) submitted`
        : 'Submitted via customer care portal',
    status:
      row.status === 'resolved' || row.status === 'approved'
        ? 'Approved'
        : row.status === 'rejected'
        ? 'Declined'
        : row.status === 'under_review'
        ? 'Info requested'
        : 'Awaiting review',
    submittedAt: `${
      source === 'AMEC' ? 'Retail portal' : 'GIG portal'
    } · ${formatShortDateTime(row.created_at)}`,
    internalNote: row.resolution_notes || 'Visible to staff only',
  }));

  const replacements = nonCancelDisputes
    .filter(
      ({ row }) =>
        row.type === 'replacement' || row.preferred_resolution === 'replacement'
    )
    .map(({ row, source }) => {
      const linkedOrder = orderMap.get(row.order_id)?.row;
      const addr =
        row.customer?.shippingAddress || linkedOrder?.customer?.shippingAddress;
      return {
        id: row.id,
        source: source === 'AMEC' ? 'Retail (AMEC)' : 'GIG Workers',
        customer: row.customer_name || row.customer?.fullName || 'Customer',
        linkedClaim: row.id,
        item:
          row.item_details?.productName ||
          linkedOrder?.items?.[0]?.productName ||
          'AquaForce 1400',
        shipment: row.replacement_waybill
          ? `AWB ${row.replacement_waybill}`
          : 'Awaiting dispatch',
        status: row.replacement_waybill ? 'Dispatched' : 'Awaiting dispatch',
        createdAt: `${
          source === 'AMEC' ? 'Retail portal' : 'GIG portal'
        } · ${formatShortDateTime(row.created_at)}`,
        deliveryAddress: addr || 'Address on the original order',
        trackingNumber: row.replacement_waybill || 'Optional until dispatched',
        internalNote: row.resolution_notes || 'Visible to staff only',
      };
    });

  const ticketMap = new Map<string, { row: any; source: 'AMEC' | 'GIG' }>();
  for (const t of amecTicketsRaw) {
    if (t?.id) ticketMap.set(t.id, { row: t, source: 'AMEC' });
  }
  for (const t of gigTicketsRaw) {
    if (t?.id && !ticketMap.has(t.id)) {
      ticketMap.set(t.id, { row: t, source: 'GIG' });
    }
  }
  const warranties = Array.from(ticketMap.values()).map(({ row, source }) => ({
    id: row.id,
    source: source === 'AMEC' ? 'Retail (AMEC)' : 'GIG Workers',
    customer: row.customer_name || 'Customer',
    product: row.subject || row.category_label || 'AquaForce 1400',
    coverage: row.callback_requested ? 'Callback requested' : 'Active',
    linkedClaim: row.order_id || claims[0]?.id || '—',
    status: 'Coverage active' as const,
    createdAt: `${
      source === 'AMEC' ? 'Retail care desk' : 'GIG care desk'
    } · ${formatShortDateTime(row.created_at)}`,
    internalNote: `${row.category_label || 'Support'} · Phone ${formatPhone(
      row.customer_phone
    )}`,
  }));

  const amecLocalProfiles = readLocalProfiles(AMEC_DIR);
  const gigLocalProfiles = readLocalProfiles(GIG_DIR);
  const customerMap = new Map<string, any>();

  const upsertCustomer = (
    phoneRaw: string,
    info: {
      name?: string;
      email?: string;
      city?: string;
      state?: string;
      updatedAt?: string;
    }
  ) => {
    const cleanPhone = String(phoneRaw || '').replace(/\D/g, '').slice(-10);
    if (!cleanPhone) return;
    const existing = customerMap.get(cleanPhone);
    const location =
      [info.city, info.state].filter(Boolean).join(', ') ||
      existing?.location ||
      'India';
    const ts = info.updatedAt || existing?.updatedAtIso || '';
    const isNewer =
      !existing ||
      (ts &&
        (!existing.updatedAtIso ||
          new Date(ts).getTime() > new Date(existing.updatedAtIso).getTime()));

    customerMap.set(cleanPhone, {
      id: `cust-${cleanPhone}`,
      name:
        (info.name && info.name !== 'Customer' ? info.name : '') ||
        existing?.name ||
        'Customer',
      email: info.email || existing?.email || '—',
      phone: formatPhone(cleanPhone),
      location,
      lastSignIn: formatShortDateTime(isNewer ? ts : existing?.updatedAtIso),
      firstSignIn: formatShortDateTime(existing?.firstAtIso || ts),
      updatedAtIso: isNewer ? ts : existing?.updatedAtIso,
      firstAtIso: existing?.firstAtIso || ts,
      isNewSignIn: true,
      followUp: existing?.followUp || 'Needs follow-up',
    });
  };

  for (const p of gigProfilesRaw) {
    upsertCustomer(p.phone, {
      name: p.full_name,
      email: p.email,
      city: p.city,
      state: p.state,
      updatedAt: p.updated_at,
    });
  }
  for (const p of [...amecLocalProfiles, ...gigLocalProfiles]) {
    upsertCustomer(p.phone, {
      name: p.fullName,
      email: p.email,
      city: p.city,
      state: p.state,
      updatedAt: p.updatedAt,
    });
  }
  for (const { row } of [...allMergedRows].reverse()) {
    upsertCustomer(row.customer_phone || row.customer?.phone, {
      name: row.customer_name || row.customer?.fullName,
      email: row.customer_email || row.customer?.email,
      city: row.customer_city || row.customer?.city,
      state: row.customer_state || row.customer?.state,
      updatedAt: row.created_at,
    });
  }

  const customers = Array.from(customerMap.values())
    .sort(
      (a, b) =>
        new Date(b.updatedAtIso || 0).getTime() -
        new Date(a.updatedAtIso || 0).getTime()
    )
    .map((c, idx) => ({
      ...c,
      isNewSignIn: idx < 10,
      followUp:
        idx % 2 === 1 ? ('Contacted' as const) : ('Needs follow-up' as const),
    }));

  const activeOrders = orders.filter((o) => o.status !== 'Pending payment');
  const revByDate = new Map<
    string,
    { label: string; revenue: number; ts: number }
  >();
  for (const o of activeOrders) {
    if (o.status === 'Cancelled' || o.paymentStatus !== 'Paid') continue;
    const d = new Date(o.createdAtIso);
    if (Number.isNaN(d.getTime())) continue;
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      timeZone: 'Asia/Kolkata',
    });
    const prev = revByDate.get(key);
    revByDate.set(key, {
      label,
      revenue: (prev?.revenue || 0) + o.totalNum,
      ts: d.getTime(),
    });
  }
  const salesTrend = Array.from(revByDate.values())
    .sort((a, b) => a.ts - b.ts)
    .slice(-7)
    .map(({ label, revenue }) => ({ date: label, revenue }));

  const notifications = [
    ...activeOrders.slice(0, 2).map((o, idx) => ({
      id: `notif-ord-${o.id}`,
      group: 'unread' as const,
      icon: (o.status === 'Completed' ? 'delivered' : 'order') as
        | 'delivered'
        | 'order',
      title: o.status === 'Completed' ? 'Order delivered' : 'Order confirmed',
      subtitle: `${o.id} · ${o.customer}`,
      time: formatShortDateTime(o.createdAtIso),
      unread: idx === 0,
      target: { page: 'order-detail' as const, orderId: o.id },
    })),
    ...cancellations.slice(0, 2).map((c) => ({
      id: `notif-cnc-${c.id}`,
      group: 'unread' as const,
      icon: 'cancel' as const,
      title: 'Cancellation requested',
      subtitle: `${c.orderId} · ${c.customer}`,
      time: c.status,
      unread: true,
      target: { page: 'cancellation-detail' as const, orderId: c.orderId },
    })),
    ...claims.slice(0, 1).map((cl) => ({
      id: `notif-clm-${cl.id}`,
      group: 'earlier' as const,
      icon: 'claim' as const,
      title: 'Claim awaiting review',
      subtitle: `${cl.id} · ${cl.customer}`,
      time: cl.status,
      unread: false,
      target: { page: 'claim-detail' as const, claimId: cl.id },
    })),
  ];

  return {
    orders,
    cancellations,
    refunds,
    claims,
    replacements,
    warranties,
    customers,
    notifications,
    salesTrend,
    meta: {
      syncedAt: new Date().toISOString(),
      amecOrdersCount: amecOrdersRaw.filter(
        (o) => o.order_status !== 'sequence_lock'
      ).length,
      gigOrdersCount: gigOrdersRaw.filter(
        (o) => o.order_status !== 'sequence_lock'
      ).length,
      activeOrdersCount: activeOrders.length,
      pendingCheckoutsCount: orders.length - activeOrders.length,
    },
  };
}

export async function updateDisputeInSupabase(
  disputeId: string,
  patch: Record<string, any>
): Promise<{ updated: boolean }> {
  const { envAmec, envGig } = loadEnvs();

  let anyUpdated = false;
  for (const env of [envAmec, envGig]) {
    const url = env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL;
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) continue;
    try {
      const res = await fetch(
        `${url}/rest/v1/promec_disputes?id=eq.${encodeURIComponent(disputeId)}`,
        {
          method: 'PATCH',
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
            Prefer: 'return=representation',
          },
          body: JSON.stringify({
            ...patch,
            updated_at: new Date().toISOString(),
          }),
          signal: AbortSignal.timeout(6000),
        }
      );
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length > 0) anyUpdated = true;
      }
    } catch {
      // ignore individual update error
    }
  }
  return { updated: anyUpdated };
}
