import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CornerUpLeft,
  FileText,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { ActionIconButton } from '../components/ActionIconButton';
import type {
  CancellationRecord,
  ClaimRecord,
  OrderRecord,
  RefundRecord,
  ReplacementRecord,
  RouteView,
  SalesPoint,
} from '../types';

interface OverviewPageProps {
  orders: OrderRecord[];
  cancellations: CancellationRecord[];
  claims: ClaimRecord[];
  refunds: RefundRecord[];
  replacements: ReplacementRecord[];
  salesTrend: SalesPoint[];
  onNavigate: (view: RouteView) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  orders,
  cancellations,
  claims,
  refunds,
  replacements,
  salesTrend,
  onNavigate,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Pending payment'),
    [orders]
  );

  const processingCount = activeOrders.filter(
    (o) => o.status === 'Processing'
  ).length;
  const inTransitCount = activeOrders.filter(
    (o) => o.status === 'In transit'
  ).length;
  const completedCount = activeOrders.filter(
    (o) => o.status === 'Completed'
  ).length;
  const cancelledCount = activeOrders.filter(
    (o) => o.status === 'Cancelled'
  ).length;

  const totalQueue = Math.max(activeOrders.length, 1);

  const chartData =
    salesTrend.length > 0
      ? salesTrend
      : [{ date: 'Today', revenue: 0 }];

  const rawMax = Math.max(...chartData.map((d) => d.revenue), 6000);
  const niceStep = Math.ceil(rawMax / 3 / 5000) * 5000 || 2000;
  const maxVal = niceStep * 3;

  const chartWidth = 600;
  const chartHeight = 160;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 28;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;

  const points = chartData.map((d, i) => {
    const x =
      chartData.length === 1
        ? padLeft + plotW / 2
        : padLeft + (i / (chartData.length - 1)) * plotW;
    const y = padTop + (1 - d.revenue / maxVal) * plotH;
    return { ...d, x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
          padTop + plotH
        ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const formatYLabel = (val: number) => {
    if (val === 0) return '₹0';
    if (val >= 100000) return `₹${(val / 1000).toFixed(0)}k`;
    return `₹${Math.round(val / 1000)}k`;
  };

  const yTicks = [
    { label: formatYLabel(niceStep * 3), val: niceStep * 3 },
    { label: formatYLabel(niceStep * 2), val: niceStep * 2 },
    { label: formatYLabel(niceStep), val: niceStep },
    { label: '₹0', val: 0 },
  ];

  const recentOrders = activeOrders.slice(0, 3);

  const pendingCancellations = cancellations.filter(
    (c) => c.status === 'Awaiting review'
  ).length;
  const pendingClaims = claims.filter(
    (c) => c.status === 'Awaiting review'
  ).length;

  const kpiCards = [
    {
      title: 'Orders',
      subtitle: `${processingCount} ${processingCount === 1 ? 'order' : 'orders'} awaiting dispatch`,
      icon: ShoppingBag,
      target: { page: 'orders' } as RouteView,
    },
    {
      title: 'Cancellations',
      subtitle: `${pendingCancellations || cancellations.length} cancellation ${(pendingCancellations || cancellations.length) === 1 ? 'request' : 'requests'}`,
      icon: XCircle,
      target: { page: 'cancellations' } as RouteView,
    },
    {
      title: 'Claims',
      subtitle: `${pendingClaims || claims.length} ${(pendingClaims || claims.length) === 1 ? 'claim' : 'claims'} awaiting review`,
      icon: FileText,
      target: { page: 'claims' } as RouteView,
    },
    {
      title: 'Refunds',
      subtitle: `${refunds.length} ${refunds.length === 1 ? 'refund' : 'refunds'} recorded`,
      icon: CornerUpLeft,
      target: { page: 'refunds' } as RouteView,
    },
  ];

  const statusBreakdown = [
    {
      label: 'Processing',
      dot: '#B45309',
      count: `${processingCount} ${processingCount === 1 ? 'order' : 'orders'}`,
      pct: `${Math.round((processingCount / totalQueue) * 100)}%`,
      flex: Math.max(processingCount, 0.2),
      barClass: 'from-[#E4B885] to-[#F7E3CA]',
    },
    {
      label: 'In transit',
      dot: '#3758B8',
      count: `${inTransitCount} ${inTransitCount === 1 ? 'order' : 'orders'}`,
      pct: `${Math.round((inTransitCount / totalQueue) * 100)}%`,
      flex: Math.max(inTransitCount, 0.2),
      barClass: 'from-[#87B0F0] to-[#C8DDFC]',
    },
    {
      label: 'Completed',
      dot: '#157F4B',
      count: `${completedCount} ${completedCount === 1 ? 'order' : 'orders'}`,
      pct: `${Math.round((completedCount / totalQueue) * 100)}%`,
      flex: Math.max(completedCount, 0.2),
      barClass: 'from-[#84C4A6] to-[#C8EAD9]',
    },
    {
      label: 'Cancelled',
      dot: '#A82433',
      count: `${cancelledCount} ${cancelledCount === 1 ? 'order' : 'orders'}`,
      pct: `${Math.round((cancelledCount / totalQueue) * 100)}%`,
      flex: Math.max(cancelledCount, 0.2),
      barClass: 'from-[#E29CA6] to-[#F6D3D8]',
    },
  ];

  const recentRequests = [
    ...cancellations.slice(0, 1).map((c) => ({
      ref: c.orderId,
      customer: c.customer,
      type: 'Cancellation',
      status: c.status,
      target: { page: 'cancellation-detail', orderId: c.orderId } as RouteView,
    })),
    ...claims.slice(0, 1).map((cl) => ({
      ref: cl.id,
      customer: cl.customer,
      type: 'Warranty claim',
      status: cl.status,
      target: { page: 'claim-detail', claimId: cl.id } as RouteView,
    })),
    ...replacements.slice(0, 1).map((rp) => ({
      ref: rp.id,
      customer: rp.customer,
      type: 'Replacement',
      status: rp.status,
      target: {
        page: 'replacement-detail',
        replacementId: rp.id,
      } as RouteView,
    })),
  ];

  const dateRangeLabel =
    chartData.length > 1
      ? `Live revenue · ${chartData[0].date} – ${
          chartData[chartData.length - 1].date
        }`
      : 'Live revenue';

  return (
    <div className="space-y-4">
      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="group flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5 text-left transition-all hover:border-[#CBD5E1] hover:shadow-[0_2px_8px_rgba(15,23,42,0.04)] cursor-pointer"
            >
              <div className="mb-5 flex items-center justify-between">
                <Icon
                  className="h-[18px] w-[18px] text-[#334155]"
                  strokeWidth={1.75}
                />
                <ArrowUpRight
                  className="h-4 w-4 text-[#475569] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.8}
                />
              </div>
              <div>
                <div className="text-[15px] font-semibold text-[#0F172A]">
                  {card.title}
                </div>
                <div className="mt-1 text-[12px] text-[#64748B]">
                  {card.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Middle Row: Sales Trend & Order Status */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Sales trend */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 lg:col-span-8">
          <div className="mb-3">
            <h2 className="text-[15px] font-semibold text-[#0F172A]">
              Sales trend
            </h2>
            <p className="mt-0.5 text-[12px] text-[#64748B]">
              {dateRangeLabel}
            </p>
          </div>

          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="h-[175px] w-full overflow-visible"
            >
              <defs>
                <linearGradient
                  id="promecSalesGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#93B7EE" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#E6EFFB" stopOpacity="0.04" />
                </linearGradient>
              </defs>

              {yTicks.map((t) => {
                const y = padTop + (1 - t.val / maxVal) * plotH;
                return (
                  <g key={t.label}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartWidth - padRight}
                      y2={y}
                      stroke="#E5EAF0"
                      strokeDasharray={t.val === 0 ? undefined : '3 3'}
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fill="#64748B"
                    >
                      {t.label}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#promecSalesGrad)" />}
              <path
                d={linePath}
                fill="none"
                stroke="#3661A8"
                strokeWidth="1.85"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {points.map((p, idx) => (
                <g key={`${p.date}-${idx}`}>
                  <text
                    x={p.x}
                    y={chartHeight - 4}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#64748B"
                  >
                    {p.date}
                  </text>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={hoveredIdx === idx ? 5 : 3.5}
                    fill="#FFFFFF"
                    stroke="#3661A8"
                    strokeWidth="2"
                  />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={16}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                </g>
              ))}
            </svg>

            {hoveredIdx !== null && points[hoveredIdx] && (
              <div
                className="pointer-events-none absolute top-2 rounded-lg border border-[#E2E8F0] bg-[#0F172A] px-2.5 py-1 text-[11px] font-medium text-white shadow-md"
                style={{
                  left: `${(
                    (points[hoveredIdx].x / chartWidth) *
                    100
                  ).toFixed(1)}%`,
                  transform: 'translateX(-50%)',
                }}
              >
                {points[hoveredIdx].date}: ₹
                {points[hoveredIdx].revenue.toLocaleString('en-IN')}
              </div>
            )}
          </div>
        </section>

        {/* Order status */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-5 lg:col-span-4">
          <div className="mb-4">
            <h2 className="text-[15px] font-semibold text-[#0F172A]">
              Order status
            </h2>
            <p className="mt-0.5 text-[12px] text-[#64748B]">
              {activeOrders.length} active orders across AMEC &amp; GIG
            </p>
          </div>

          {/* 4 Segmented Pill Bars */}
          <div className="mb-5 flex gap-2">
            {statusBreakdown.map((item) => (
              <div
                key={item.label}
                style={{ flex: item.flex }}
                className={`h-3 rounded-sm bg-gradient-to-r ${item.barClass}`}
              />
            ))}
          </div>

          <div className="divide-y divide-[#F1F5F9]">
            {statusBreakdown.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between py-2.5 text-[12.5px]"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.dot }}
                  />
                  <span className="font-medium text-[#475569]">
                    {item.label}
                  </span>
                </div>
                <div className="flex items-center gap-6">
                  <span className="text-[#64748B]">{item.count}</span>
                  <span className="w-8 text-right font-semibold text-[#0F172A]">
                    {item.pct}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Recent orders & Recent requests */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Recent orders */}
        <section className="min-w-0 rounded-xl border border-[#E5EAF0] bg-white p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#0F172A]">
              Recent orders
            </h2>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'orders' })}
              className="rounded-lg bg-[#EEF1F5] px-3 py-1.5 text-[12px] font-medium text-[#0F172A] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-[#F1F5F9]">
            {recentOrders.map((order, idx) => (
              <button
                key={order.id}
                type="button"
                onClick={() =>
                  onNavigate({ page: 'order-detail', orderId: order.id })
                }
                className={`flex w-full items-center justify-between gap-2 px-2.5 py-3 text-left transition-colors hover:bg-[#F4F7FA] cursor-pointer ${
                  idx === 1 ? 'rounded-lg bg-[#F4F7FA]' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold text-[#0F172A]">
                    {order.invoiceNumber || order.id}
                  </div>
                  <div className="mt-0.5 truncate text-[12px] text-[#64748B]">
                    {order.customer}
                  </div>
                </div>
                <StatusBadge label={order.status} />
              </button>
            ))}
          </div>
        </section>

        {/* Recent requests */}
        <section className="min-w-0 rounded-xl border border-[#E5EAF0] bg-white p-5 lg:col-span-8">
          <h2 className="mb-3 text-[15px] font-semibold text-[#0F172A]">
            Recent requests
          </h2>

          <div className="overflow-x-auto rounded-xl border border-[#E5EAF0]">
            <table className="w-full border-collapse text-left whitespace-nowrap">
              <thead>
                <tr className="border-b border-[#E5EAF0] bg-[#F4F6F9] text-[12px] font-medium text-[#475569]">
                  <th className="px-3.5 py-2.5 font-medium">Reference</th>
                  <th className="px-3.5 py-2.5 font-medium">Customer</th>
                  <th className="px-3.5 py-2.5 font-medium">Request type</th>
                  <th className="px-3.5 py-2.5 font-medium">Status</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEEF3] text-[13px]">
                {recentRequests.map((req) => (
                  <tr
                    key={`${req.type}-${req.ref}`}
                    className="transition-colors hover:bg-[#F8FAFC]"
                  >
                    <td
                      className="max-w-[155px] truncate px-3.5 py-3.5 font-semibold text-[#0F172A]"
                      title={req.ref}
                    >
                      {req.ref}
                    </td>
                    <td className="max-w-[120px] truncate px-3.5 py-3.5 text-[#334155]">
                      {req.customer}
                    </td>
                    <td className="px-3.5 py-3.5 text-[#334155]">{req.type}</td>
                    <td className="px-3.5 py-3.5">
                      <StatusBadge label={req.status} />
                    </td>
                    <td className="px-3.5 py-3.5 text-right">
                      <ActionIconButton
                        onClick={() => onNavigate(req.target)}
                        ariaLabel={`Open ${req.ref}`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
