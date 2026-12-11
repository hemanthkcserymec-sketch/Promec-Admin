import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Search,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { ActionIconButton } from '../components/ActionIconButton';
import type { OrderRecord, OrderStatus, RouteView } from '../types';

interface OrdersPageProps {
  orders: OrderRecord[];
  onNavigate: (view: RouteView) => void;
}

type StatusFilter = 'All orders' | OrderStatus;

export const OrdersPage: React.FC<OrdersPageProps> = ({
  orders,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All orders');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [drawerOrder, setDrawerOrder] = useState<OrderRecord | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!drawerOrder) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOrder(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [drawerOrder]);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Pending payment'),
    [orders]
  );

  const counts = useMemo(() => {
    return {
      total: activeOrders.length,
      processing: activeOrders.filter((o) => o.status === 'Processing').length,
      inTransit: activeOrders.filter((o) => o.status === 'In transit').length,
      completed: activeOrders.filter((o) => o.status === 'Completed').length,
    };
  }, [activeOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base =
      statusFilter === 'Pending payment'
        ? orders.filter((o) => o.status === 'Pending payment')
        : statusFilter === 'All orders'
        ? activeOrders
        : activeOrders.filter((o) => o.status === statusFilter);

    return base.filter((order) => {
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        (order.invoiceNumber || '').toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.product.toLowerCase().includes(q) ||
        (order.source || '').toLowerCase().includes(q)
      );
    });
  }, [orders, activeOrders, searchQuery, statusFilter]);

  const latestHighlightOrder =
    activeOrders.find((o) => o.status === 'Completed') ??
    activeOrders.find((o) => o.paymentStatus === 'Paid') ??
    activeOrders[0];

  const filterOptions: StatusFilter[] = [
    'All orders',
    'Processing',
    'In transit',
    'Completed',
    'Cancelled',
    'Pending payment',
  ];

  const summaryCards = [
    { label: 'Total orders', value: counts.total, icon: ShoppingBag },
    { label: 'Processing', value: counts.processing, icon: Clock },
    { label: 'In transit', value: counts.inTransit, icon: Truck },
    { label: 'Completed', value: counts.completed, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-4">
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#E5EAF0] bg-white p-5"
            >
              <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#334155]">
                <Icon className="h-4 w-4 text-[#475569]" strokeWidth={1.75} />
                <span>{card.label}</span>
              </div>
              <div className="mt-4 text-[26px] font-semibold leading-none text-[#0F172A]">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-[290px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order ID or customer"
            className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 text-[12.5px] text-[#0F172A] placeholder-[#64748B] outline-none focus:border-[#94A3B8]"
          />
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex h-9 min-w-[140px] items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-[12.5px] font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
          >
            <span>
              {statusFilter === 'All orders'
                ? 'All orders'
                : `Status: ${statusFilter}`}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#64748B]" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-10 z-30 w-[180px] rounded-xl border border-[#E5EAF0] bg-white p-1.5 shadow-[0_12px_30px_rgba(15,23,42,0.12)]">
              {filterOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setStatusFilter(option);
                    setDropdownOpen(false);
                  }}
                  className={`flex w-full items-center rounded-lg px-3 py-2 text-left text-[12.5px] font-medium transition-colors cursor-pointer ${
                    statusFilter === option
                      ? 'bg-[#E6EFFB] text-[#0F172A]'
                      : 'text-[#334155] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E5EAF0] bg-white">
        <table className="w-full border-collapse text-left whitespace-nowrap">
          <thead>
            <tr className="border-b border-[#E5EAF0] bg-[#F4F6F9] text-[12px] font-medium text-[#475569]">
              <th className="px-3.5 py-3 font-medium">Order ID</th>
              <th className="px-3.5 py-3 font-medium">Customer</th>
              <th className="px-3.5 py-3 font-medium">Product</th>
              <th className="px-3.5 py-3 font-medium">Ordered on</th>
              <th className="px-3.5 py-3 font-medium">Total</th>
              <th className="px-3.5 py-3 font-medium">Status</th>
              <th className="px-3.5 py-3 pr-4 text-right font-medium">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEEF3] text-[13px]">
            {filteredOrders.map((order) => (
              <tr
                key={order.id}
                onClick={() => setDrawerOrder(order)}
                className="transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                <td
                  className="max-w-[175px] truncate px-3.5 py-3.5 font-semibold text-[#0F172A]"
                  title={order.invoiceNumber || order.id}
                >
                  <div className="truncate">
                    {order.invoiceNumber || order.id}
                  </div>
                  {order.source && (
                    <div className="truncate text-[11px] font-normal text-[#64748B]">
                      {order.source}
                    </div>
                  )}
                </td>
                <td
                  className="max-w-[135px] truncate px-3.5 py-3.5 text-[#334155]"
                  title={order.customer}
                >
                  {order.customer}
                </td>
                <td
                  className="max-w-[175px] truncate px-3.5 py-3.5 text-[#334155]"
                  title={order.product}
                >
                  {order.product}
                </td>
                <td className="px-3.5 py-3.5 text-[#334155]">
                  {order.orderedOn}
                </td>
                <td className="px-3.5 py-3.5 text-[#334155]">{order.total}</td>
                <td className="px-3.5 py-3.5">
                  <StatusBadge label={order.status} />
                </td>
                <td className="px-3.5 py-3.5 pr-4 text-right">
                  <ActionIconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      setDrawerOrder(order);
                    }}
                    ariaLabel={`Inspect order ${order.id}`}
                  />
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-8 text-center text-[13px] text-[#64748B]"
                >
                  No orders match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Latest Order Summary Card */}
      {statusFilter === 'All orders' &&
        !searchQuery.trim() &&
        latestHighlightOrder && (
          <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[#F1F5F9] pb-4">
              <div>
                <h2 className="text-[15px] font-semibold text-[#0F172A]">
                  {latestHighlightOrder.status === 'Completed'
                    ? 'Latest completed order'
                    : 'Latest paid order'}
                </h2>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  {latestHighlightOrder.invoiceNumber || latestHighlightOrder.id}{' '}
                  · {latestHighlightOrder.customer}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'order-detail',
                    orderId: latestHighlightOrder.id,
                  })
                }
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#EEF1F5] px-3.5 text-[12px] font-semibold text-[#0F172A] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
              >
                <span>View full order</span>
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="text-[11.5px] text-[#64748B]">Item</div>
                <div className="mt-1 truncate text-[13px] font-semibold text-[#0F172A]">
                  {latestHighlightOrder.product}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#64748B]">
                  {latestHighlightOrder.qty} item · {latestHighlightOrder.sku}
                </div>
              </div>
              <div className="lg:border-l lg:border-[#EAEEF3] lg:pl-6">
                <div className="text-[11.5px] text-[#64748B]">Payment</div>
                <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                  {latestHighlightOrder.total}{' '}
                  {latestHighlightOrder.paymentStatus.toLowerCase()}
                </div>
                <div className="mt-0.5 text-[11.5px] text-[#64748B]">
                  {latestHighlightOrder.paymentMethod} ·{' '}
                  {latestHighlightOrder.refundStatus === 'None'
                    ? 'No refund'
                    : latestHighlightOrder.refundStatus}
                </div>
              </div>
              <div className="lg:border-l lg:border-[#EAEEF3] lg:pl-6">
                <div className="text-[11.5px] text-[#64748B]">Delivery</div>
                <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                  {latestHighlightOrder.orderedOn}
                </div>
                <div className="mt-0.5 truncate text-[11.5px] text-[#64748B]">
                  {latestHighlightOrder.deliveryNote}
                </div>
              </div>
              <div className="lg:border-l lg:border-[#EAEEF3] lg:pl-6">
                <div className="text-[11.5px] text-[#64748B]">Tracking</div>
                <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                  {latestHighlightOrder.carrier}
                </div>
                <div className="mt-0.5 truncate text-[11.5px] text-[#64748B]">
                  {latestHighlightOrder.trackingNumber}
                </div>
              </div>
            </div>
          </section>
        )}

      {/* Slide-Over Order Drawer */}
      {drawerOrder && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/20"
          onClick={() => setDrawerOrder(null)}
        >
          <aside
            className="flex h-full w-full max-w-[440px] flex-col justify-between overflow-y-auto border-l border-[#E5EAF0] bg-white p-6 shadow-[-16px_0_40px_rgba(15,23,42,0.12)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              {/* Drawer Header */}
              <div className="mb-6 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-[18px] font-semibold text-[#0F172A]">
                    Order {drawerOrder.invoiceNumber || drawerOrder.id}
                  </h2>
                  <p className="mt-0.5 truncate text-[12px] text-[#64748B]">
                    {drawerOrder.id}
                    {drawerOrder.source ? ` · ${drawerOrder.source}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <StatusBadge label={drawerOrder.status} />
                  <button
                    type="button"
                    onClick={() => setDrawerOrder(null)}
                    aria-label="Close drawer"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Items */}
              <div className="mb-6">
                <div className="mb-2 text-[13px] font-semibold text-[#0F172A]">
                  Items
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F6F9] px-4 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold text-[#0F172A]">
                      {drawerOrder.product}
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[#64748B]">
                      {drawerOrder.sku} · Qty {drawerOrder.qty}
                    </div>
                  </div>
                  <div className="shrink-0 text-[13px] font-semibold text-[#0F172A]">
                    {drawerOrder.total}
                  </div>
                </div>
              </div>

              {/* Order and customer */}
              <div className="mb-6 border-t border-[#EAEEF3] pt-5">
                <div className="mb-3 text-[13px] font-semibold text-[#0F172A]">
                  Order and customer
                </div>
                <div className="grid grid-cols-2 gap-y-4 gap-x-3">
                  <div>
                    <div className="text-[11.5px] text-[#64748B]">Customer</div>
                    <div className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                      {drawerOrder.customer}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Ordered on
                    </div>
                    <div className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                      {drawerOrder.orderedOn}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[11.5px] text-[#64748B]">
                      Delivery address
                    </div>
                    <div className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                      {drawerOrder.deliveryAddress}
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipment and order activity */}
              <div className="border-t border-[#EAEEF3] pt-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#0F172A]">
                    Shipment and order activity
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = drawerOrder.id;
                      setDrawerOrder(null);
                      onNavigate({ page: 'order-detail', orderId: targetId });
                    }}
                    className="text-[12px] font-medium text-[#2955A6] hover:underline cursor-pointer"
                  >
                    Open full order
                  </button>
                </div>
                <div className="mb-4 grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-[11.5px] text-[#64748B]">Carrier</div>
                    <div className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                      {drawerOrder.carrier}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Tracking number
                    </div>
                    <div className="mt-0.5 truncate text-[13px] font-semibold text-[#0F172A]">
                      {drawerOrder.trackingNumber}
                    </div>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {drawerOrder.drawerTimeline.map((evt, idx) => (
                    <div
                      key={`${evt.label}-${idx}`}
                      className="flex items-center justify-between text-[12.5px]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            evt.active ? 'bg-[#1D3557]' : 'bg-[#CBD5E1]'
                          }`}
                        />
                        <span
                          className={
                            evt.active
                              ? 'font-semibold text-[#0F172A]'
                              : 'text-[#334155]'
                          }
                        >
                          {evt.label}
                        </span>
                      </div>
                      <span className="text-[11.5px] text-[#64748B]">
                        {evt.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Payment summary */}
            <div className="mt-6 rounded-xl border border-[#EAEEF3] bg-[#F4F6F9] p-4">
              <div className="mb-3 text-[13px] font-semibold text-[#0F172A]">
                Payment summary
              </div>
              <div className="grid grid-cols-2 gap-4 border-b border-[#E2E8F0] pb-3">
                <div>
                  <div className="text-[11.5px] text-[#64748B]">Payment</div>
                  <div className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                    {drawerOrder.paymentDrawerLabel}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Refund status
                  </div>
                  <div className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">
                    {drawerOrder.refundStatus}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#0F172A]">
                  Order total
                </span>
                <span className="text-[14px] font-semibold text-[#0F172A]">
                  {drawerOrder.total}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
