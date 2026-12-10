import React from 'react';
import { Check } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import type { OrderRecord, RouteView } from '../types';

interface OrderDetailPageProps {
  order: OrderRecord;
  onNavigate: (view: RouteView) => void;
}

export const OrderDetailPage: React.FC<OrderDetailPageProps> = ({
  order,
  onNavigate,
}) => {
  const showBackTop = order.status === 'Completed' || !order.hasCancellation;

  return (
    <div className="space-y-4">
      {showBackTop && (
        <div>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'orders' })}
            className="h-9 rounded-lg bg-[#EEF1F5] px-4 text-[12.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
          >
            Back to orders
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Column */}
        <div className="space-y-4 lg:col-span-8">
          {/* Order items */}
          <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
            <h2 className="mb-4 text-[15px] font-semibold text-[#0F172A]">
              Order items
            </h2>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EAEEF3] text-[12px] font-medium text-[#64748B]">
                  <th className="pb-2.5 font-medium">Product</th>
                  <th className="pb-2.5 font-medium">SKU</th>
                  <th className="pb-2.5 font-medium">Qty</th>
                  <th className="pb-2.5 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr className="text-[13px]">
                  <td className="pt-3.5 font-semibold text-[#0F172A]">
                    {order.product}
                  </td>
                  <td className="pt-3.5 text-[#334155]">{order.sku}</td>
                  <td className="pt-3.5 text-[#334155]">{order.qty}</td>
                  <td className="pt-3.5 text-right font-medium text-[#0F172A]">
                    {order.total}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* Payment summary & Delivery details */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <section className="rounded-xl border border-[#E5EAF0] bg-white p-5">
              <h2 className="mb-4 text-[15px] font-semibold text-[#0F172A]">
                Payment summary
              </h2>
              <div className="grid grid-cols-2 gap-y-5">
                <div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Payment status
                  </div>
                  <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                    {order.paymentStatus}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Order total
                  </div>
                  <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                    {order.total}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Payment method
                  </div>
                  <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                    {order.paymentMethod}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#64748B]">
                    Refund status
                  </div>
                  <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                    {order.refundStatus}
                  </div>
                </div>
              </div>
            </section>

            <section className="flex flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
              <div>
                <h2 className="mb-4 text-[15px] font-semibold text-[#0F172A]">
                  Delivery details
                </h2>
                <div className="space-y-3.5">
                  <div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Recipient
                    </div>
                    <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                      {order.customer}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11.5px] text-[#64748B]">
                      Shipping address
                    </div>
                    <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                      {order.deliveryAddress}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 text-[12px] text-[#64748B]">
                {order.deliveryNote}
              </div>
            </section>
          </div>

          {order.hasCancellation && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() =>
                  onNavigate({ page: 'cancellation-detail', orderId: order.id })
                }
                className="h-9 rounded-lg bg-[#EEF1F5] px-4 text-[12.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
              >
                Review cancellation
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Order timeline */}
        <section className="h-fit rounded-xl border border-[#E5EAF0] bg-white p-5 lg:col-span-4">
          <h2 className="mb-4 text-[15px] font-semibold text-[#0F172A]">
            Order timeline
          </h2>
          <div className="mb-5 grid grid-cols-2 gap-4 border-b border-[#EAEEF3] pb-4">
            <div>
              <div className="text-[11.5px] text-[#64748B]">Carrier</div>
              <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                {order.carrier}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">
                Tracking number
              </div>
              <div className="mt-1 text-[13px] font-semibold text-[#0F172A]">
                {order.trackingNumber}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            {order.timeline.map((evt, idx) => {
              const isLast = idx === order.timeline.length - 1;
              const isCompletedStyle = order.status === 'Completed';
              return (
                <div key={`${evt.title}-${idx}`} className="relative flex gap-3">
                  {!isLast && (
                    <span
                      className={`absolute left-[9px] top-5 h-[calc(100%+4px)] w-[1.5px] ${
                        isCompletedStyle ? 'bg-[#A7DEC1]' : 'bg-[#B7CCF0]'
                      }`}
                    />
                  )}
                  <span className="relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                    {evt.state === 'done' ? (
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full ${
                          isCompletedStyle
                            ? 'bg-[#DCF3E6] text-[#157F4B]'
                            : 'bg-[#E6EDFC] text-[#3758B8]'
                        }`}
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                      </span>
                    ) : (
                      <span className="h-4 w-4 rounded-full border-2 border-[#3758B8] bg-white" />
                    )}
                  </span>
                  <div className="flex flex-1 items-start justify-between gap-2">
                    <div>
                      <div className="text-[13px] font-semibold text-[#0F172A]">
                        {evt.title}
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-[#64748B]">
                        {evt.subtitle}
                      </div>
                    </div>
                    {evt.badge && <StatusBadge label={evt.badge} />}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
