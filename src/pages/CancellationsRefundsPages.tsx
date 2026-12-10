import React, { useState } from 'react';
import { AlertCircle, Check, FileText, X } from 'lucide-react';
import { ActivityTimelineCard } from '../components/ActivityTimelineCard';
import { Modal } from '../components/Modal';
import { RecordsListView } from '../components/RecordsListView';
import { StatusBadge } from '../components/StatusBadge';
import type { CancellationRecord, RefundRecord, RouteView } from '../types';

interface CancellationsListProps {
  cancellations: CancellationRecord[];
  onNavigate: (view: RouteView) => void;
}

export const CancellationsListPage: React.FC<CancellationsListProps> = ({
  cancellations,
  onNavigate,
}) => {
  return (
    <RecordsListView
      headers={[
        'Reference',
        'Customer / account',
        'Details',
        'Status',
        'Action',
      ]}
      rows={cancellations.map((c) => ({
        id: c.orderId,
        col1: c.orderId,
        col2: c.customer,
        col3: c.reason,
        status: c.status,
      }))}
      onOpenRow={(orderId) =>
        onNavigate({ page: 'cancellation-detail', orderId })
      }
    />
  );
};

interface CancellationDetailProps {
  cancellation: CancellationRecord;
  defaultRefundId: string;
  onUpdateCancellation: (updated: CancellationRecord) => void;
  onNavigate: (view: RouteView) => void;
}

export const CancellationDetailPage: React.FC<CancellationDetailProps> = ({
  cancellation,
  defaultRefundId,
  onUpdateCancellation,
  onNavigate,
}) => {
  const [declineOpen, setDeclineOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [internalNote, setInternalNote] = useState('');

  const handleConfirmDecline = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCancellation({
      ...cancellation,
      status: 'Declined',
      declineReason: declineReason.trim() || 'Request declined by operations',
    });
    setDeclineOpen(false);
    setDeclineReason('');
    onNavigate({ page: 'cancellations' });
  };

  const handleConfirmApprove = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCancellation({
      ...cancellation,
      status: 'Approved',
      internalNote: internalNote.trim() || cancellation.internalNote,
    });
    setApproveOpen(false);
    setInternalNote('');
    onNavigate({ page: 'refund-detail', refundId: defaultRefundId });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Details */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-6 lg:col-span-8">
          <div className="mb-5 flex items-start justify-between border-b border-[#EAEEF3] pb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Cancellation request
              </h2>
              <p className="mt-0.5 text-[12px] text-[#64748B]">
                Order {cancellation.orderId}
              </p>
            </div>
            <StatusBadge label={cancellation.status} />
          </div>

          <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-2">
            <div>
              <div className="text-[11.5px] text-[#64748B]">Customer</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {cancellation.customer}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">
                Shipment status
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {cancellation.shipmentStatus}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">
                Cancellation reason
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {cancellation.reason}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">Payment</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {cancellation.paymentLabel}
              </div>
            </div>
          </div>
        </section>

        {/* Right Timeline */}
        <div className="lg:col-span-4">
          <ActivityTimelineCard
            steps={[
              {
                title: 'Request submitted',
                subtitle: cancellation.submittedAt,
                completed: true,
              },
              {
                title:
                  cancellation.status === 'Awaiting review'
                    ? 'Awaiting decision'
                    : `Decision: ${cancellation.status}`,
                subtitle:
                  cancellation.status === 'Awaiting review'
                    ? 'Support review pending'
                    : 'Reviewed by Operations',
                completed: cancellation.status !== 'Awaiting review',
              },
            ]}
            internalNote={cancellation.internalNote}
          />
        </div>
      </div>

      {/* Bottom Decision Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5EAF0] bg-white px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-[13.5px] font-semibold text-[#0F172A]">
            Cancellation decision
          </h3>
          <p className="mt-0.5 text-[12px] text-[#64748B]">
            Approve or decline the customer&apos;s request.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setDeclineOpen(true)}
            className="h-9 shrink-0 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-white px-4 text-[12.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
          >
            Decline request
          </button>
          <button
            type="button"
            onClick={() => setApproveOpen(true)}
            className="promec-btn-dark h-9 shrink-0 whitespace-nowrap rounded-lg px-4 text-[12.5px] font-semibold text-white transition-all cursor-pointer"
          >
            Approve cancellation
          </button>
        </div>
      </section>

      {/* Decline Cancellation Modal */}
      <Modal
        open={declineOpen}
        onClose={() => setDeclineOpen(false)}
        maxWidthClass="max-w-[440px]"
      >
        <form onSubmit={handleConfirmDecline} className="p-6">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FCE7E9] text-[#A82433]">
                <AlertCircle className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#0F172A]">
                  Decline cancellation
                </h3>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  Tell the customer why their order can&apos;t be cancelled.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDeclineOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mb-5">
            <label className="mb-1.5 block text-[12px] font-medium text-[#334155]">
              Reason for customer
            </label>
            <textarea
              rows={3}
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="Explain the decision"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white p-3 text-[13px] text-[#0F172A] placeholder-[#94A3B8] outline-none focus:border-[#94A3B8]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setDeclineOpen(false)}
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-4 text-[12.5px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 rounded-lg bg-[#A61D33] px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#8E172B] cursor-pointer"
            >
              Decline request
            </button>
          </div>
        </form>
      </Modal>

      {/* Approve Cancellation Modal */}
      <Modal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        maxWidthClass="max-w-[440px]"
      >
        <form onSubmit={handleConfirmApprove} className="p-6">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF3F8] text-[#475569]">
                <FileText className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#0F172A]">
                  Approve cancellation
                </h3>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  Review the cancellation for order {cancellation.orderId}.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setApproveOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mb-5">
            <label className="mb-1.5 block text-[12px] font-medium text-[#334155]">
              Internal note
            </label>
            <textarea
              rows={3}
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              placeholder="Add context for staff"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white p-3 text-[13px] text-[#0F172A] placeholder-[#94A3B8] outline-none focus:border-[#94A3B8]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setApproveOpen(false)}
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-4 text-[12.5px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="promec-btn-dark h-9 rounded-lg px-4 text-[12.5px] font-semibold text-white transition-all cursor-pointer"
            >
              Approve and review refund
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

interface RefundsListProps {
  refunds: RefundRecord[];
  onNavigate: (view: RouteView) => void;
}

export const RefundsListPage: React.FC<RefundsListProps> = ({
  refunds,
  onNavigate,
}) => {
  return (
    <RecordsListView
      headers={[
        'Reference',
        'Customer / account',
        'Details',
        'Status',
        'Action',
      ]}
      rows={refunds.map((r) => ({
        id: r.id,
        col1: r.id,
        col2: r.customer,
        col3: r.amount,
        status: r.status,
      }))}
      onOpenRow={(refundId) => onNavigate({ page: 'refund-detail', refundId })}
    />
  );
};

interface RefundDetailProps {
  refund: RefundRecord;
  onUpdateRefund: (updated: RefundRecord) => void;
  onNavigate: (view: RouteView) => void;
}

export const RefundDetailPage: React.FC<RefundDetailProps> = ({
  refund,
  onUpdateRefund,
  onNavigate,
}) => {
  const [initiateOpen, setInitiateOpen] = useState(false);
  const [initiatedModalOpen, setInitiatedModalOpen] = useState(false);
  const [amountInput, setAmountInput] = useState(refund.amount);
  const [reasonInput, setReasonInput] = useState(refund.reason);

  const handleConfirmRefund = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateRefund({
      ...refund,
      amount: amountInput.trim() || refund.amount,
      reason: reasonInput.trim() || refund.reason,
      status: 'Pending confirmation',
    });
    setInitiateOpen(false);
    setInitiatedModalOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Refund Details */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-6 lg:col-span-8">
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Refund details
              </h2>
              <p className="mt-0.5 text-[12px] text-[#64748B]">
                {refund.id} · Order {refund.orderId}
              </p>
            </div>
            <StatusBadge label={refund.status} />
          </div>

          <div className="mb-5 rounded-xl bg-[#F4F6F9] px-5 py-4">
            <div className="text-[11.5px] text-[#64748B]">
              Refundable balance
            </div>
            <div className="mt-1 text-[22px] font-semibold text-[#0F172A]">
              {refund.amount}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2">
            <div>
              <div className="text-[11.5px] text-[#64748B]">Customer</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {refund.customer}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">
                Refund destination
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {refund.destination}
              </div>
            </div>
          </div>
        </section>

        {/* Right Timeline */}
        <div className="lg:col-span-4">
          <ActivityTimelineCard
            steps={[
              {
                title: 'Refund record created',
                subtitle: refund.createdAt,
                completed: true,
              },
              {
                title:
                  refund.status === 'Pending confirmation'
                    ? 'Pending confirmation'
                    : 'Ready to initiate',
                subtitle:
                  refund.status === 'Pending confirmation'
                    ? 'Awaiting confirmation from the payment provider.'
                    : 'Awaiting admin confirmation',
                completed: refund.status === 'Pending confirmation',
              },
            ]}
            internalNote={refund.internalNote}
          />
        </div>
      </div>

      {/* Bottom Action Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5EAF0] bg-white px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-[13.5px] font-semibold text-[#0F172A]">
            Refund action
          </h3>
          <p className="mt-0.5 text-[12px] text-[#64748B]">
            Review the amount before confirming the refund.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAmountInput(refund.amount);
            setReasonInput(refund.reason);
            setInitiateOpen(true);
          }}
          className="promec-btn-dark h-9 rounded-lg px-4 text-[12.5px] font-semibold text-white transition-all cursor-pointer"
        >
          Initiate refund
        </button>
      </section>

      {/* Initiate Refund Modal */}
      <Modal
        open={initiateOpen}
        onClose={() => setInitiateOpen(false)}
        maxWidthClass="max-w-[440px]"
      >
        <form onSubmit={handleConfirmRefund} className="p-6">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF3F8] text-[#475569]">
                <FileText className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#0F172A]">
                  Initiate refund
                </h3>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  Review the amount for order {refund.orderId} before
                  confirming.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInitiateOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#334155]">
                Amount · full or partial
              </label>
              <input
                type="text"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F4F6F9] px-3.5 text-[13px] text-[#334155] outline-none focus:border-[#94A3B8] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#334155]">
                Reason
              </label>
              <input
                type="text"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F4F6F9] px-3.5 text-[13px] text-[#334155] outline-none focus:border-[#94A3B8] focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setInitiateOpen(false)}
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-4 text-[12.5px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="promec-btn-dark h-9 rounded-lg px-4 text-[12.5px] font-semibold text-white transition-all cursor-pointer"
            >
              Confirm refund
            </button>
          </div>
        </form>
      </Modal>

      {/* Refund Initiated Confirmation Modal */}
      <Modal
        open={initiatedModalOpen}
        onClose={() => setInitiatedModalOpen(false)}
        maxWidthClass="max-w-[350px]"
      >
        <div className="relative p-6 text-center">
          <button
            type="button"
            onClick={() => setInitiatedModalOpen(false)}
            className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#DCF3E6] text-[#157F4B]">
            <Check className="h-5 w-5" strokeWidth={2.2} />
          </div>

          <h3 className="text-[17px] font-semibold text-[#0F172A]">
            Refund initiated
          </h3>
          <p className="mt-1 text-[12px] text-[#64748B]">
            {refund.id} · Order {refund.orderId}
          </p>

          <div className="mt-5 rounded-xl bg-[#F4F6F9] p-3.5 text-left">
            <div className="text-[12px] font-semibold text-[#0F172A]">
              Pending confirmation
            </div>
            <div className="mt-0.5 text-[11.5px] text-[#64748B]">
              Awaiting confirmation from the payment provider.
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setInitiatedModalOpen(false);
              onNavigate({ page: 'refunds' });
            }}
            className="promec-btn-dark mt-5 h-10 w-full rounded-lg text-[13px] font-semibold text-white transition-all cursor-pointer"
          >
            View refunds
          </button>
        </div>
      </Modal>
    </div>
  );
};
