import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import {
  INITIAL_CANCELLATIONS,
  INITIAL_CLAIMS,
  INITIAL_CUSTOMERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_REFUNDS,
  INITIAL_REPLACEMENTS,
  INITIAL_WARRANTIES,
  SALES_TREND_DATA,
} from './data/mockData';
import { AuthPages } from './pages/AuthPages';
import {
  CancellationDetailPage,
  CancellationsListPage,
  RefundDetailPage,
  RefundsListPage,
} from './pages/CancellationsRefundsPages';
import { CustomersPage } from './pages/CustomersPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { OrdersPage } from './pages/OrdersPage';
import { OverviewPage } from './pages/OverviewPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  ClaimDetailPage,
  ClaimsListPage,
  ReplacementDetailPage,
  ReplacementsListPage,
  WarrantyDetailPage,
  WarrantyListPage,
} from './pages/SupportPages';
import type {
  CancellationRecord,
  ClaimRecord,
  CustomerRecord,
  NotificationItem,
  OrderRecord,
  RefundRecord,
  ReplacementRecord,
  RouteView,
  SalesPoint,
  WarrantyRecord,
} from './types';

function getPageTitle(route: RouteView, orders: OrderRecord[]): string {
  switch (route.page) {
    case 'overview':
      return 'Dashboard';
    case 'orders':
      return 'Orders';
    case 'order-detail': {
      const order = orders.find((o) => o.id === route.orderId);
      const displayId = order?.invoiceNumber || route.orderId;
      if (order?.status === 'Completed') {
        return `Order ${displayId} · Completed`;
      }
      return `Order ${displayId}`;
    }
    case 'cancellations':
      return 'Cancellations';
    case 'cancellation-detail':
      return `Cancellation · ${route.orderId}`;
    case 'refunds':
      return 'Refunds';
    case 'refund-detail':
      return `Refund ${route.refundId}`;
    case 'claims':
      return 'Claims';
    case 'claim-detail':
      return `Claim ${route.claimId}`;
    case 'replacements':
      return 'Replacements';
    case 'replacement-detail':
      return `Replacement ${route.replacementId}`;
    case 'warranty':
      return 'Warranty & Care Desk';
    case 'warranty-detail':
      return `Warranty ${route.warrantyId}`;
    case 'customers':
      return 'Customers';
    case 'settings':
      return 'Settings';
    default:
      return 'Dashboard';
  }
}

export function App() {
  const [route, setRoute] = useState<RouteView>({ page: 'login' });
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [cancellations, setCancellations] = useState<CancellationRecord[]>(
    INITIAL_CANCELLATIONS
  );
  const [refunds, setRefunds] = useState<RefundRecord[]>(INITIAL_REFUNDS);
  const [claims, setClaims] = useState<ClaimRecord[]>(INITIAL_CLAIMS);
  const [replacements, setReplacements] = useState<ReplacementRecord[]>(
    INITIAL_REPLACEMENTS
  );
  const [warranties, setWarranties] =
    useState<WarrantyRecord[]>(INITIAL_WARRANTIES);
  const [customers, setCustomers] =
    useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [salesTrend, setSalesTrend] =
    useState<SalesPoint[]>(SALES_TREND_DATA);
  const [isSyncing, setIsSyncing] = useState(false);

  const applyLivePayload = (data: any) => {
    if (Array.isArray(data.orders) && data.orders.length > 0) {
      setOrders(data.orders);
    }
    if (Array.isArray(data.cancellations) && data.cancellations.length > 0) {
      setCancellations(data.cancellations);
    }
    if (Array.isArray(data.refunds) && data.refunds.length > 0) {
      setRefunds(data.refunds);
    }
    if (Array.isArray(data.claims) && data.claims.length > 0) {
      setClaims(data.claims);
    }
    if (Array.isArray(data.replacements) && data.replacements.length > 0) {
      setReplacements(data.replacements);
    }
    if (Array.isArray(data.warranties) && data.warranties.length > 0) {
      setWarranties(data.warranties);
    }
    if (Array.isArray(data.customers) && data.customers.length > 0) {
      setCustomers(data.customers);
    }
    if (Array.isArray(data.notifications) && data.notifications.length > 0) {
      setNotifications(data.notifications);
    }
    if (Array.isArray(data.salesTrend) && data.salesTrend.length > 0) {
      setSalesTrend(data.salesTrend);
    }
  };

  const apiBase = import.meta.env.BASE_URL.replace(/\/+$/, '');

  const loadLiveData = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(`${apiBase}/api/live-data`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success) applyLivePayload(data);
    } catch {
      // Keep fallback state if backend is unreachable
    } finally {
      setIsSyncing(false);
    }
  }, [apiBase]);

  useEffect(() => {
    let active = true;
    fetch(`${apiBase}/api/live-data`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success) applyLivePayload(data);
      })
      .catch(() => {
        // Keep fallback state if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, [apiBase]);

  const persistDisputePatch = async (
    disputeId: string,
    patch: Record<string, unknown>
  ) => {
    try {
      await fetch(`${apiBase}/api/disputes/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disputeId, patch }),
      });
    } catch {
      // Ignore offline write error
    }
  };

  if (
    route.page === 'login' ||
    route.page === 'reset-password' ||
    route.page === 'reset-sent'
  ) {
    return (
      <AuthPages
        mode={route.page}
        onLogin={() => setRoute({ page: 'overview' })}
        onForgotPassword={() => setRoute({ page: 'reset-password' })}
        onSendReset={() => setRoute({ page: 'reset-sent' })}
        onBackToLogin={() => setRoute({ page: 'login' })}
      />
    );
  }

  const handleNotificationClick = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === item.id ? { ...n, unread: false, group: 'earlier' } : n
      )
    );
    setRoute(item.target);
  };

  const handleUpdateCancellation = (updated: CancellationRecord) => {
    setCancellations((prev) =>
      prev.map((c) => (c.orderId === updated.orderId ? updated : c))
    );
    void persistDisputePatch(updated.id, {
      status:
        updated.status === 'Approved'
          ? 'resolved'
          : updated.status === 'Declined'
          ? 'rejected'
          : 'submitted',
      resolution_notes: updated.declineReason || updated.internalNote,
    });
  };

  const handleUpdateRefund = (updated: RefundRecord) => {
    setRefunds((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleUpdateClaim = (updated: ClaimRecord) => {
    setClaims((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    void persistDisputePatch(updated.id, {
      status:
        updated.status === 'Approved'
          ? 'resolved'
          : updated.status === 'Declined'
          ? 'rejected'
          : updated.status === 'Info requested'
          ? 'under_review'
          : 'submitted',
      resolution_notes: updated.internalNote,
    });
  };

  const handleUpdateReplacement = (updated: ReplacementRecord) => {
    setReplacements((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    );
    void persistDisputePatch(updated.id, {
      replacement_waybill:
        updated.trackingNumber !== 'Optional until dispatched'
          ? updated.trackingNumber
          : null,
      resolution_notes: updated.internalNote,
    });
  };

  const handleUpdateFollowUp = (
    customerId: string,
    followUp: 'Needs follow-up' | 'Contacted'
  ) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, followUp } : c))
    );
  };

  const renderPage = () => {
    switch (route.page) {
      case 'overview':
        return (
          <OverviewPage
            orders={orders}
            cancellations={cancellations}
            claims={claims}
            refunds={refunds}
            replacements={replacements}
            salesTrend={salesTrend}
            onNavigate={setRoute}
          />
        );

      case 'orders':
        return <OrdersPage orders={orders} onNavigate={setRoute} />;

      case 'order-detail': {
        const order = orders.find((o) => o.id === route.orderId) ?? orders[0];
        return <OrderDetailPage order={order} onNavigate={setRoute} />;
      }

      case 'cancellations':
        return (
          <CancellationsListPage
            cancellations={cancellations}
            onNavigate={setRoute}
          />
        );

      case 'cancellation-detail': {
        const cancellation =
          cancellations.find((c) => c.orderId === route.orderId) ??
          cancellations[0];
        return (
          <CancellationDetailPage
            cancellation={cancellation}
            defaultRefundId={refunds[0]?.id || 'RF-0032'}
            onUpdateCancellation={handleUpdateCancellation}
            onNavigate={setRoute}
          />
        );
      }

      case 'refunds':
        return <RefundsListPage refunds={refunds} onNavigate={setRoute} />;

      case 'refund-detail': {
        const refund =
          refunds.find((r) => r.id === route.refundId) ?? refunds[0];
        return (
          <RefundDetailPage
            refund={refund}
            onUpdateRefund={handleUpdateRefund}
            onNavigate={setRoute}
          />
        );
      }

      case 'claims':
        return <ClaimsListPage claims={claims} onNavigate={setRoute} />;

      case 'claim-detail': {
        const claim = claims.find((c) => c.id === route.claimId) ?? claims[0];
        return (
          <ClaimDetailPage
            claim={claim}
            defaultReplacementId={replacements[0]?.id || 'RP-0082'}
            onUpdateClaim={handleUpdateClaim}
            onNavigate={setRoute}
          />
        );
      }

      case 'replacements':
        return (
          <ReplacementsListPage
            replacements={replacements}
            onNavigate={setRoute}
          />
        );

      case 'replacement-detail': {
        const replacement =
          replacements.find((r) => r.id === route.replacementId) ??
          replacements[0];
        return (
          <ReplacementDetailPage
            replacement={replacement}
            onUpdateReplacement={handleUpdateReplacement}
            onNavigate={setRoute}
          />
        );
      }

      case 'warranty':
        return (
          <WarrantyListPage warranties={warranties} onNavigate={setRoute} />
        );

      case 'warranty-detail': {
        const warranty =
          warranties.find((w) => w.id === route.warrantyId) ?? warranties[0];
        return <WarrantyDetailPage warranty={warranty} onNavigate={setRoute} />;
      }

      case 'customers':
        return (
          <CustomersPage
            customers={customers}
            activeTab={route.tab}
            onTabChange={(tab) => setRoute({ page: 'customers', tab })}
            onUpdateFollowUp={handleUpdateFollowUp}
          />
        );

      case 'settings':
        return (
          <SettingsPage
            onResetPassword={() => setRoute({ page: 'reset-password' })}
          />
        );
    }
  };

  return (
    <AppShell
      route={route}
      pageTitle={getPageTitle(route, orders)}
      onNavigate={setRoute}
      onConfirmLogout={() => setRoute({ page: 'login' })}
      notifications={notifications}
      onNotificationClick={handleNotificationClick}
      orders={orders}
      customers={customers}
      claims={claims}
      isSyncing={isSyncing}
      onRefreshLiveData={() => {
        void loadLiveData();
      }}
    >
      {renderPage()}
    </AppShell>
  );
}

export default App;
