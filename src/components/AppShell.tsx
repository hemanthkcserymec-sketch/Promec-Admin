import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  LayoutGrid,
  LogOut,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  UserPlus,
  Users,
  X,
  XCircle,
  FileText,
} from 'lucide-react';
import { PromecLogo } from './PromecLogo';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';
import type {
  ClaimRecord,
  CustomerRecord,
  NotificationItem,
  OrderRecord,
  RouteView,
} from '../types';

interface AppShellProps {
  route: RouteView;
  pageTitle: string;
  onNavigate: (view: RouteView) => void;
  onConfirmLogout: () => void;
  notifications: NotificationItem[];
  onNotificationClick: (item: NotificationItem) => void;
  orders: OrderRecord[];
  customers: CustomerRecord[];
  claims: ClaimRecord[];
  isSyncing?: boolean;
  onRefreshLiveData?: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  route,
  pageTitle,
  onNavigate,
  onConfirmLogout,
  notifications,
  onNotificationClick,
  orders,
  customers,
  claims,
  isSyncing = false,
  onRefreshLiveData,
  children,
}) => {
  const isOrdersSection =
    route.page === 'orders' ||
    route.page === 'order-detail' ||
    route.page === 'cancellations' ||
    route.page === 'cancellation-detail' ||
    route.page === 'refunds' ||
    route.page === 'refund-detail';

  const isSupportSection =
    route.page === 'claims' ||
    route.page === 'claim-detail' ||
    route.page === 'replacements' ||
    route.page === 'replacement-detail' ||
    route.page === 'warranty' ||
    route.page === 'warranty-detail';

  const [ordersExpanded, setOrdersExpanded] = useState(isOrdersSection);
  const [supportExpanded, setSupportExpanded] = useState(isSupportSection);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [operationsOpen, setOperationsOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const opsRef = useRef<HTMLDivElement>(null);

  const effectiveOrdersExpanded = ordersExpanded || isOrdersSection;
  const effectiveSupportExpanded = supportExpanded || isSupportSection;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (opsRef.current && !opsRef.current.contains(e.target as Node)) {
        setOperationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadNotifications = notifications.filter((n) => n.unread);
  const earlierNotifications = notifications.filter((n) => !n.unread);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; meta: string; target: RouteView }[] = [];

    orders.forEach((o) => {
      if (
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.product.toLowerCase().includes(q)
      ) {
        results.push({
          label: `${o.id} · ${o.customer}`,
          meta: `Order · ${o.status}`,
          target: { page: 'order-detail', orderId: o.id },
        });
      }
    });

    customers.forEach((c) => {
      if (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      ) {
        results.push({
          label: c.name,
          meta: `Customer · ${c.email}`,
          target: { page: 'customers', tab: 'all' },
        });
      }
    });

    claims.forEach((cl) => {
      if (
        cl.id.toLowerCase().includes(q) ||
        cl.customer.toLowerCase().includes(q) ||
        cl.issueSummary.toLowerCase().includes(q)
      ) {
        results.push({
          label: `${cl.id} · ${cl.customer}`,
          meta: `Claim · ${cl.status}`,
          target: { page: 'claim-detail', claimId: cl.id },
        });
      }
    });

    return results;
  }, [searchQuery, orders, customers, claims]);

  const renderNotifIcon = (icon: NotificationItem['icon']) => {
    const cls = 'h-4 w-4 text-[#64748B]';
    switch (icon) {
      case 'order':
        return <ShoppingBag className={cls} strokeWidth={1.75} />;
      case 'delivered':
        return <CheckCircle2 className={cls} strokeWidth={1.75} />;
      case 'signin':
        return <UserPlus className={cls} strokeWidth={1.75} />;
      case 'cancel':
        return <XCircle className={cls} strokeWidth={1.75} />;
      case 'claim':
        return <FileText className={cls} strokeWidth={1.75} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-white text-[#0F172A]">
      {/* Left Sidebar */}
      <aside className="sticky top-0 flex h-screen w-[224px] xl:w-[240px] shrink-0 flex-col justify-between overflow-y-auto border-r border-[#E6EAF0] bg-[#F3F5F8] px-4 py-4">
        <div>
          {/* Logo */}
          <button
            type="button"
            onClick={() => onNavigate({ page: 'overview' })}
            className="mb-5 flex items-center px-1 cursor-pointer"
            aria-label="Go to Overview"
          >
            <PromecLogo size="sm" />
          </button>

          {/* Sidebar Search */}
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && sidebarSearch.trim()) {
                  setSearchQuery(sidebarSearch);
                  setSearchModalOpen(true);
                }
              }}
              placeholder="Search"
              className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 text-[13px] text-[#0F172A] placeholder-[#64748B] outline-none transition-colors focus:border-[#94A3B8]"
            />
          </div>

          {/* Primary Nav */}
          <nav className="space-y-1">
            {/* Overview */}
            <button
              type="button"
              onClick={() => onNavigate({ page: 'overview' })}
              className={`flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13px] font-medium transition-colors cursor-pointer ${
                route.page === 'overview'
                  ? 'bg-[#0B0F17] text-white'
                  : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
              }`}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              <span>Overview</span>
            </button>

            {/* Orders Group */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (!ordersExpanded) {
                    setOrdersExpanded(true);
                    onNavigate({ page: 'orders' });
                  } else if (!isOrdersSection) {
                    onNavigate({ page: 'orders' });
                  } else {
                    setOrdersExpanded((prev) => !prev);
                  }
                }}
                className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-[13px] font-medium transition-colors cursor-pointer ${
                  isOrdersSection
                    ? 'bg-[#0B0F17] text-white'
                    : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span>Orders</span>
                </span>
                {effectiveOrdersExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5 opacity-80" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 opacity-80" />
                )}
              </button>

              {effectiveOrdersExpanded && (
                <div className="mt-1 space-y-1 pl-4">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'orders' })}
                    className={`flex w-full items-center rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      route.page === 'orders' || route.page === 'order-detail'
                        ? 'bg-[#E6EFFB] text-[#0F172A]'
                        : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
                    }`}
                  >
                    All orders
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'cancellations' })}
                    className={`flex w-full items-center rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      route.page === 'cancellations' ||
                      route.page === 'cancellation-detail'
                        ? 'bg-[#E6EFFB] text-[#0F172A]'
                        : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
                    }`}
                  >
                    Cancellations
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'refunds' })}
                    className={`flex w-full items-center rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      route.page === 'refunds' || route.page === 'refund-detail'
                        ? 'bg-[#E6EFFB] text-[#0F172A]'
                        : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
                    }`}
                  >
                    Refunds
                  </button>
                </div>
              )}
            </div>

            {/* Support Group */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (!supportExpanded) {
                    setSupportExpanded(true);
                    onNavigate({ page: 'claims' });
                  } else if (!isSupportSection) {
                    onNavigate({ page: 'claims' });
                  } else {
                    setSupportExpanded((prev) => !prev);
                  }
                }}
                className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-[13px] font-medium transition-colors cursor-pointer ${
                  isSupportSection
                    ? 'bg-[#0B0F17] text-white'
                    : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Headphones className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                  <span>Support</span>
                </span>
                {effectiveSupportExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5 opacity-80" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 opacity-80" />
                )}
              </button>

              {effectiveSupportExpanded && (
                <div className="mt-1 space-y-1 pl-4">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'claims' })}
                    className={`flex w-full items-center rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      route.page === 'claims' || route.page === 'claim-detail'
                        ? 'bg-[#E6EFFB] text-[#0F172A]'
                        : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
                    }`}
                  >
                    Claims
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'replacements' })}
                    className={`flex w-full items-center rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      route.page === 'replacements' ||
                      route.page === 'replacement-detail'
                        ? 'bg-[#E6EFFB] text-[#0F172A]'
                        : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
                    }`}
                  >
                    Replacements
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'warranty' })}
                    className={`flex w-full items-center rounded-lg px-3 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      route.page === 'warranty' ||
                      route.page === 'warranty-detail'
                        ? 'bg-[#E6EFFB] text-[#0F172A]'
                        : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
                    }`}
                  >
                    Warranty &amp; Care Desk
                  </button>
                </div>
              )}
            </div>

            {/* Customers */}
            <button
              type="button"
              onClick={() => onNavigate({ page: 'customers', tab: 'all' })}
              className={`flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[13px] font-medium transition-colors cursor-pointer ${
                route.page === 'customers'
                  ? 'bg-[#0B0F17] text-white'
                  : 'text-[#475569] hover:bg-[#E9EDF3] hover:text-[#0F172A]'
              }`}
            >
              <Users className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              <span>Customers</span>
            </button>
          </nav>
        </div>

        {/* Log out button */}
        <button
          type="button"
          onClick={() => setLogoutModalOpen(true)}
          className="flex w-full items-center gap-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-[13px] font-semibold text-[#0F172A] transition-colors hover:bg-white cursor-pointer"
        >
          <LogOut className="h-4 w-4 text-[#475569]" strokeWidth={1.8} />
          <span>Log out</span>
        </button>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#EAEEF3] bg-white px-6 xl:px-7">
          <h1 className="shrink-0 whitespace-nowrap text-[15px] font-semibold text-[#0F172A]">
            {pageTitle}
          </h1>

          {/* Center Search Bar Trigger */}
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSearchModalOpen(true);
            }}
            className="flex h-9 w-full max-w-[300px] min-w-[160px] items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F4F6F9] px-3.5 text-left text-[12.5px] text-[#64748B] transition-colors hover:border-[#CBD5E1] hover:bg-[#EEF2F6] cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
            <span className="truncate">Search orders, customers or claims</span>
          </button>

          {/* Right Utilities */}
          <div className="flex items-center gap-2.5">
            {onRefreshLiveData && (
              <button
                type="button"
                onClick={onRefreshLiveData}
                title="Sync live data from GIG Workers & AMEC AquaForce"
                aria-label="Sync live data"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin text-[#2563EB]' : ''}`}
                  strokeWidth={1.8}
                />
              </button>
            )}
            {/* Notifications Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setOperationsOpen(false);
                }}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#334155] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                <Bell className="h-4 w-4" strokeWidth={1.8} />
                {unreadNotifications.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-11 z-40 w-[348px] rounded-2xl border border-[#E5EAF0] bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.12)]">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[15px] font-semibold text-[#0F172A]">
                        Notifications
                      </span>
                      {unreadNotifications.length > 0 && (
                        <StatusBadge
                          label={`${unreadNotifications.length} unread`}
                          tone="blue"
                        />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      aria-label="Close notifications"
                      className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {unreadNotifications.length > 0 && (
                    <div className="mb-3">
                      <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                        UNREAD
                      </div>
                      <div className="space-y-1.5">
                        {unreadNotifications.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setNotificationsOpen(false);
                              onNotificationClick(item);
                            }}
                            className="flex w-full items-start justify-between gap-2.5 rounded-xl bg-[#F4F7FA] px-3 py-2.5 text-left transition-colors hover:bg-[#EBF0F7] cursor-pointer"
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white border border-[#E2E8F0]">
                                {renderNotifIcon(item.icon)}
                              </span>
                              <div>
                                <div className="text-[12.5px] font-semibold text-[#0F172A]">
                                  {item.title}
                                </div>
                                <div className="text-[11.5px] text-[#64748B]">
                                  {item.subtitle}
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <span className="text-[11px] text-[#64748B]">
                                {item.time}
                              </span>
                              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {earlierNotifications.length > 0 && (
                    <div>
                      <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                        EARLIER
                      </div>
                      <div className="space-y-1.5">
                        {earlierNotifications.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setNotificationsOpen(false);
                              onNotificationClick(item);
                            }}
                            className="flex w-full items-start justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#F8FAFC] cursor-pointer"
                          >
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F8FAFC] border border-[#E2E8F0]">
                                {renderNotifIcon(item.icon)}
                              </span>
                              <div>
                                <div className="text-[12.5px] font-semibold text-[#0F172A]">
                                  {item.title}
                                </div>
                                <div className="text-[11.5px] text-[#64748B]">
                                  {item.subtitle}
                                </div>
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] text-[#64748B]">
                              {item.time}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Operations Menu */}
            <div className="relative" ref={opsRef}>
              <button
                type="button"
                onClick={() => {
                  setOperationsOpen((prev) => !prev);
                  setNotificationsOpen(false);
                }}
                className="flex h-9 items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-[12.5px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8EDF3] text-[11px] font-semibold text-[#334155]">
                  O
                </span>
                <span>Operations</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
              </button>

              {operationsOpen && (
                <div className="absolute right-0 top-11 z-40 w-[180px] rounded-xl border border-[#E5EAF0] bg-white p-1.5 shadow-[0_14px_32px_rgba(15,23,42,0.12)]">
                  <button
                    type="button"
                    onClick={() => {
                      setOperationsOpen(false);
                      onNavigate({ page: 'settings' });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    <Settings className="h-4 w-4 text-[#475569]" strokeWidth={1.8} />
                    <span>Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOperationsOpen(false);
                      setLogoutModalOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 text-[#475569]" strokeWidth={1.8} />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 bg-white px-7 py-6">{children}</main>
      </div>

      {/* Global Search PROMEC Modal */}
      <Modal
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        maxWidthClass="max-w-[340px]"
      >
        <div className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[#0F172A]">
              Search PROMEC
            </h2>
            <button
              type="button"
              onClick={() => setSearchModalOpen(false)}
              aria-label="Close search"
              className="flex h-6 w-6 items-center justify-center rounded-md text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Type order ID, customer or claim..."
              className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-3 text-[12.5px] text-[#0F172A] placeholder-[#94A3B8] outline-none focus:border-[#94A3B8] focus:bg-white"
            />
          </div>

          {!searchQuery.trim() ? (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  setSearchModalOpen(false);
                  onNavigate({ page: 'orders' });
                }}
                className="flex w-full items-center justify-between rounded-lg bg-[#F1F5F9] px-3.5 py-2.5 text-left text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#E6EFFB] cursor-pointer"
              >
                <span>Orders</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchModalOpen(false);
                  onNavigate({ page: 'customers', tab: 'all' });
                }}
                className="flex w-full items-center justify-between rounded-lg bg-[#F1F5F9] px-3.5 py-2.5 text-left text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#E6EFFB] cursor-pointer"
              >
                <span>Customers</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchModalOpen(false);
                  onNavigate({ page: 'claims' });
                }}
                className="flex w-full items-center justify-between rounded-lg bg-[#F1F5F9] px-3.5 py-2.5 text-left text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#E6EFFB] cursor-pointer"
              >
                <span>Claims</span>
              </button>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="max-h-60 space-y-1.5 overflow-y-auto">
              {searchResults.map((res, idx) => (
                <button
                  key={`${res.label}-${idx}`}
                  type="button"
                  onClick={() => {
                    setSearchModalOpen(false);
                    onNavigate(res.target);
                  }}
                  className="flex w-full flex-col rounded-lg bg-[#F4F7FA] px-3.5 py-2 text-left transition-colors hover:bg-[#E6EFFB] cursor-pointer"
                >
                  <span className="text-[13px] font-medium text-[#0F172A]">
                    {res.label}
                  </span>
                  <span className="text-[11px] text-[#64748B]">{res.meta}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-lg bg-[#F8FAFC] px-3.5 py-4 text-center text-[12.5px] text-[#64748B]">
              No matching orders, customers or claims.
            </div>
          )}
        </div>
      </Modal>

      {/* Log out of PROMEC? Modal */}
      <Modal
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        maxWidthClass="max-w-[390px]"
      >
        <div className="p-6">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]">
              <LogOut className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <h2 className="text-[15px] font-semibold text-[#0F172A]">
              Log out of PROMEC?
            </h2>
          </div>
          <p className="mb-6 text-[13px] text-[#64748B]">
            You&apos;ll return to the admin sign-in screen.
          </p>
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setLogoutModalOpen(false)}
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-4 text-[13px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
            >
              Stay signed in
            </button>
            <button
              type="button"
              onClick={() => {
                setLogoutModalOpen(false);
                onConfirmLogout();
              }}
              className="promec-btn-dark h-9 rounded-lg px-4 text-[13px] font-medium text-white transition-all cursor-pointer"
            >
              Log out
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
