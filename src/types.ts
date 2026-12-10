export type RouteView =
  | { page: 'login' }
  | { page: 'reset-password' }
  | { page: 'reset-sent' }
  | { page: 'overview' }
  | { page: 'orders' }
  | { page: 'order-detail'; orderId: string }
  | { page: 'cancellations' }
  | { page: 'cancellation-detail'; orderId: string }
  | { page: 'refunds' }
  | { page: 'refund-detail'; refundId: string }
  | { page: 'claims' }
  | { page: 'claim-detail'; claimId: string }
  | { page: 'replacements' }
  | { page: 'replacement-detail'; replacementId: string }
  | { page: 'warranty' }
  | { page: 'warranty-detail'; warrantyId: string }
  | { page: 'customers'; tab: 'all' | 'new-signins' }
  | { page: 'settings' };

export type OrderStatus =
  | 'Processing'
  | 'In transit'
  | 'Completed'
  | 'Cancelled'
  | 'Pending payment';

export interface TimelineEvent {
  title: string;
  subtitle: string;
  state: 'done' | 'current' | 'upcoming' | 'muted';
  badge?: string;
}

export interface OrderRecord {
  id: string;
  invoiceNumber?: string;
  source?: string;
  customer: string;
  phone?: string;
  email?: string;
  product: string;
  sku: string;
  qty: number;
  orderedOn: string;
  createdAtIso?: string;
  total: string;
  totalNum?: number;
  status: OrderStatus;
  deliveryAddress: string;
  deliveryNote: string;
  carrier: string;
  trackingNumber: string;
  paymentStatus: string;
  paymentMethod: string;
  paymentDrawerLabel: string;
  refundStatus: string;
  hasCancellation?: boolean;
  timeline: TimelineEvent[];
  drawerTimeline: { label: string; time: string; active: boolean }[];
}

export interface CancellationRecord {
  id: string;
  orderId: string;
  source?: string;
  customer: string;
  reason: string;
  shipmentStatus: string;
  paymentLabel: string;
  status: 'Awaiting review' | 'Approved' | 'Declined';
  submittedAt: string;
  internalNote: string;
  declineReason?: string;
}

export interface RefundRecord {
  id: string;
  orderId: string;
  customer: string;
  amount: string;
  destination: string;
  status: 'Ready to initiate' | 'Pending confirmation' | 'Completed';
  createdAt: string;
  internalNote: string;
  reason: string;
}

export interface ClaimRecord {
  id: string;
  source?: string;
  customer: string;
  originalOrder: string;
  warrantyCoverage: string;
  issueSummary: string;
  evidence: string;
  status: 'Awaiting review' | 'Info requested' | 'Approved' | 'Declined';
  submittedAt: string;
  internalNote: string;
}

export interface ReplacementRecord {
  id: string;
  source?: string;
  customer: string;
  linkedClaim: string;
  item: string;
  shipment: string;
  status: 'Awaiting dispatch' | 'Dispatched';
  createdAt: string;
  deliveryAddress: string;
  trackingNumber: string;
  internalNote: string;
}

export interface WarrantyRecord {
  id: string;
  source?: string;
  customer: string;
  product: string;
  coverage: string;
  linkedClaim: string;
  status: 'Coverage active';
  createdAt: string;
  internalNote: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  lastSignIn: string;
  firstSignIn?: string;
  isNewSignIn?: boolean;
  followUp?: 'Needs follow-up' | 'Contacted';
}

export interface NotificationItem {
  id: string;
  group: 'unread' | 'earlier';
  icon: 'order' | 'delivered' | 'signin' | 'cancel' | 'claim';
  title: string;
  subtitle: string;
  time: string;
  unread: boolean;
  target: RouteView;
}

export interface SalesPoint {
  date: string;
  revenue: number;
}

export interface LiveMeta {
  syncedAt: string;
  amecOrdersCount: number;
  gigOrdersCount: number;
  activeOrdersCount: number;
  pendingCheckoutsCount: number;
}
