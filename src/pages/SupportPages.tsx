import React, { useState } from 'react';
import { AlertCircle, Check, FileText, X } from 'lucide-react';
import { ActivityTimelineCard } from '../components/ActivityTimelineCard';
import { Modal } from '../components/Modal';
import { RecordsListView } from '../components/RecordsListView';
import { StatusBadge } from '../components/StatusBadge';
import type {
  ClaimRecord,
  ReplacementRecord,
  RouteView,
  WarrantyRecord,
} from '../types';

/* ==================== CLAIMS ==================== */

interface ClaimsListProps {
  claims: ClaimRecord[];
  onNavigate: (view: RouteView) => void;
}

export const ClaimsListPage: React.FC<ClaimsListProps> = ({
  claims,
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
      rows={claims.map((c) => ({
        id: c.id,
        col1: c.id,
        col2: c.customer,
        col3: c.issueSummary,
        status: c.status,
      }))}
      onOpenRow={(claimId) => onNavigate({ page: 'claim-detail', claimId })}
    />
  );
};

interface ClaimDetailProps {
  claim: ClaimRecord;
  defaultReplacementId: string;
  onUpdateClaim: (updated: ClaimRecord) => void;
  onNavigate: (view: RouteView) => void;
}

export const ClaimDetailPage: React.FC<ClaimDetailProps> = ({
  claim,
  defaultReplacementId,
  onUpdateClaim,
  onNavigate,
}) => {
  const [declineOpen, setDeclineOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);

  const [declineReason, setDeclineReason] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [decisionNote, setDecisionNote] = useState('');

  const handleDecline = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateClaim({
      ...claim,
      status: 'Declined',
      internalNote: declineReason.trim() || claim.internalNote,
    });
    setDeclineOpen(false);
    setDeclineReason('');
    onNavigate({ page: 'claims' });
  };

  const handleRequestInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateClaim({
      ...claim,
      status: 'Info requested',
      internalNote: infoMessage.trim() || claim.internalNote,
    });
    setInfoOpen(false);
    setInfoMessage('');
    onNavigate({ page: 'claims' });
  };

  const handleApprove = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateClaim({
      ...claim,
      status: 'Approved',
      internalNote: decisionNote.trim() || claim.internalNote,
    });
    setApproveOpen(false);
    setDecisionNote('');
    onNavigate({
      page: 'replacement-detail',
      replacementId: defaultReplacementId,
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Claim Details */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-6 lg:col-span-8">
          <div className="mb-5 flex items-start justify-between border-b border-[#EAEEF3] pb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Claim details
              </h2>
              <p className="mt-0.5 text-[12px] text-[#64748B]">
                Claim {claim.id}
              </p>
            </div>
            <StatusBadge label={claim.status} />
          </div>

          <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-2">
            <div>
              <div className="text-[11.5px] text-[#64748B]">Customer</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {claim.customer}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">Original order</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {claim.originalOrder}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">
                Warranty coverage
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {claim.warrantyCoverage}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">Evidence</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {claim.evidence}
              </div>
            </div>
          </div>
        </section>

        {/* Right Timeline */}
        <div className="lg:col-span-4">
          <ActivityTimelineCard
            steps={[
              {
                title: 'Claim submitted',
                subtitle: claim.submittedAt,
                completed: true,
              },
              {
                title:
                  claim.status === 'Awaiting review'
                    ? 'Awaiting review'
                    : claim.status,
                subtitle:
                  claim.status === 'Awaiting review'
                    ? 'Review the claim and submitted evidence.'
                    : 'Updated by Operations',
                completed: claim.status !== 'Awaiting review',
              },
            ]}
            internalNote={claim.internalNote}
          />
        </div>
      </div>

      {/* Bottom Decision Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5EAF0] bg-white px-6 py-4 lg:flex-row lg:items-center">
        <div>
          <h3 className="text-[13.5px] font-semibold text-[#0F172A]">
            Claim decision
          </h3>
          <p className="mt-0.5 text-[12px] text-[#64748B]">
            Choose how to respond to the warranty claim.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setDeclineOpen(true)}
            className="h-9 shrink-0 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-white px-4 text-[12.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
          >
            Decline claim
          </button>
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className="h-9 shrink-0 whitespace-nowrap rounded-lg border border-[#E2E8F0] bg-white px-4 text-[12.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] cursor-pointer"
          >
            Request more information
          </button>
          <button
            type="button"
            onClick={() => setApproveOpen(true)}
            className="promec-btn-dark h-9 shrink-0 whitespace-nowrap rounded-lg px-4 text-[12.5px] font-semibold text-white transition-all cursor-pointer"
          >
            Approve claim
          </button>
        </div>
      </section>

      {/* Decline Claim Modal */}
      <Modal
        open={declineOpen}
        onClose={() => setDeclineOpen(false)}
        maxWidthClass="max-w-[440px]"
      >
        <form onSubmit={handleDecline} className="p-6">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FCE7E9] text-[#A82433]">
                <AlertCircle className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#0F172A]">
                  Decline claim
                </h3>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  Explain why claim {claim.id} was declined.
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
              Decline claim
            </button>
          </div>
        </form>
      </Modal>

      {/* Request More Information Modal */}
      <Modal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        maxWidthClass="max-w-[440px]"
      >
        <form onSubmit={handleRequestInfo} className="p-6">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF3F8] text-[#475569]">
                <FileText className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#0F172A]">
                  Request more information
                </h3>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  Tell the customer what you need to review their claim.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInfoOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mb-5">
            <label className="mb-1.5 block text-[12px] font-medium text-[#334155]">
              Customer message
            </label>
            <textarea
              rows={3}
              value={infoMessage}
              onChange={(e) => setInfoMessage(e.target.value)}
              placeholder="Ask for the details or photos needed"
              className="w-full rounded-lg border border-[#E2E8F0] bg-white p-3 text-[13px] text-[#0F172A] placeholder-[#94A3B8] outline-none focus:border-[#94A3B8]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setInfoOpen(false)}
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-4 text-[12.5px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="promec-btn-dark h-9 rounded-lg px-4 text-[12.5px] font-semibold text-white transition-all cursor-pointer"
            >
              Send request
            </button>
          </div>
        </form>
      </Modal>

      {/* Approve Claim Modal */}
      <Modal
        open={approveOpen}
        onClose={() => setApproveOpen(false)}
        maxWidthClass="max-w-[440px]"
      >
        <form onSubmit={handleApprove} className="p-6">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF3F8] text-[#475569]">
                <FileText className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#0F172A]">
                  Approve claim
                </h3>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  Record your decision for claim {claim.id}.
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
              Decision note
            </label>
            <textarea
              rows={3}
              value={decisionNote}
              onChange={(e) => setDecisionNote(e.target.value)}
              placeholder="Add review context"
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
              Approve and review replacement
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ==================== REPLACEMENTS ==================== */

interface ReplacementsListProps {
  replacements: ReplacementRecord[];
  onNavigate: (view: RouteView) => void;
}

export const ReplacementsListPage: React.FC<ReplacementsListProps> = ({
  replacements,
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
      rows={replacements.map((r) => ({
        id: r.id,
        col1: r.id,
        col2: r.customer,
        col3: r.item,
        status: r.status,
      }))}
      onOpenRow={(replacementId) =>
        onNavigate({ page: 'replacement-detail', replacementId })
      }
    />
  );
};

interface ReplacementDetailProps {
  replacement: ReplacementRecord;
  onUpdateReplacement: (updated: ReplacementRecord) => void;
  onNavigate: (view: RouteView) => void;
}

export const ReplacementDetailPage: React.FC<ReplacementDetailProps> = ({
  replacement,
  onUpdateReplacement,
  onNavigate,
}) => {
  const [arrangeOpen, setArrangeOpen] = useState(false);
  const [arrangedModalOpen, setArrangedModalOpen] = useState(false);

  const [itemInput, setItemInput] = useState(replacement.item);
  const [addressInput, setAddressInput] = useState(replacement.deliveryAddress);
  const [trackingInput, setTrackingInput] = useState(
    replacement.trackingNumber
  );

  const handleConfirmReplacement = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateReplacement({
      ...replacement,
      item: itemInput.trim() || replacement.item,
      deliveryAddress: addressInput.trim() || replacement.deliveryAddress,
      trackingNumber: trackingInput.trim() || replacement.trackingNumber,
      status: 'Awaiting dispatch',
    });
    setArrangeOpen(false);
    setArrangedModalOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Replacement Details */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-6 lg:col-span-8">
          <div className="mb-5 flex items-start justify-between border-b border-[#EAEEF3] pb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Replacement details
              </h2>
              <p className="mt-0.5 text-[12px] text-[#64748B]">
                Replacement {replacement.id}
              </p>
            </div>
            <StatusBadge label={replacement.status} />
          </div>

          <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-2">
            <div>
              <div className="text-[11.5px] text-[#64748B]">Customer</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {replacement.customer}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">Linked claim</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {replacement.linkedClaim}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">
                Replacement item
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {replacement.item}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">Shipment</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {replacement.shipment}
              </div>
            </div>
          </div>
        </section>

        {/* Right Timeline */}
        <div className="lg:col-span-4">
          <ActivityTimelineCard
            steps={[
              {
                title: 'Replacement record created',
                subtitle: replacement.createdAt,
                completed: true,
              },
              {
                title: 'Awaiting dispatch',
                subtitle: 'The replacement has yet to ship.',
                completed: false,
              },
            ]}
            internalNote={replacement.internalNote}
          />
        </div>
      </div>

      {/* Bottom Action Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5EAF0] bg-white px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-[13.5px] font-semibold text-[#0F172A]">
            Replacement action
          </h3>
          <p className="mt-0.5 text-[12px] text-[#64748B]">
            Confirm the replacement item and delivery details.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setItemInput(replacement.item);
            setAddressInput(replacement.deliveryAddress);
            setTrackingInput(replacement.trackingNumber);
            setArrangeOpen(true);
          }}
          className="promec-btn-dark h-9 rounded-lg px-4 text-[12.5px] font-semibold text-white transition-all cursor-pointer"
        >
          Arrange replacement
        </button>
      </section>

      {/* Arrange Replacement Modal */}
      <Modal
        open={arrangeOpen}
        onClose={() => setArrangeOpen(false)}
        maxWidthClass="max-w-[440px]"
      >
        <form onSubmit={handleConfirmReplacement} className="p-6">
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EFF3F8] text-[#475569]">
                <FileText className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-[15px] font-semibold text-[#0F172A]">
                  Arrange replacement
                </h3>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  Confirm the replacement item and delivery details.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setArrangeOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#334155]">
                Item
              </label>
              <input
                type="text"
                value={itemInput}
                onChange={(e) => setItemInput(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F4F6F9] px-3.5 text-[13px] text-[#334155] outline-none focus:border-[#94A3B8] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#334155]">
                Delivery address
              </label>
              <input
                type="text"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F4F6F9] px-3.5 text-[13px] text-[#475569] outline-none focus:border-[#94A3B8] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#334155]">
                Tracking number
              </label>
              <input
                type="text"
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-[#F4F6F9] px-3.5 text-[13px] text-[#475569] outline-none focus:border-[#94A3B8] focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setArrangeOpen(false)}
              className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-4 text-[12.5px] font-medium text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="promec-btn-dark h-9 rounded-lg px-4 text-[12.5px] font-semibold text-white transition-all cursor-pointer"
            >
              Confirm replacement
            </button>
          </div>
        </form>
      </Modal>

      {/* Replacement Arranged Confirmation Modal */}
      <Modal
        open={arrangedModalOpen}
        onClose={() => setArrangedModalOpen(false)}
        maxWidthClass="max-w-[350px]"
      >
        <div className="relative p-6 text-center">
          <button
            type="button"
            onClick={() => setArrangedModalOpen(false)}
            className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#DCF3E6] text-[#157F4B]">
            <Check className="h-5 w-5" strokeWidth={2.2} />
          </div>

          <h3 className="text-[17px] font-semibold text-[#0F172A]">
            Replacement arranged
          </h3>
          <p className="mt-1 text-[12px] text-[#64748B]">
            {replacement.id} · Claim {replacement.linkedClaim}
          </p>

          <div className="mt-5 rounded-xl bg-[#F4F6F9] p-3.5 text-left">
            <div className="text-[12px] font-semibold text-[#0F172A]">
              Awaiting dispatch
            </div>
            <div className="mt-0.5 text-[11.5px] text-[#64748B]">
              Tracking will be available once the replacement ships.
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setArrangedModalOpen(false);
              onNavigate({ page: 'replacements' });
            }}
            className="promec-btn-dark mt-5 h-10 w-full rounded-lg text-[13px] font-semibold text-white transition-all cursor-pointer"
          >
            View replacements
          </button>
        </div>
      </Modal>
    </div>
  );
};

/* ==================== WARRANTY & CARE DESK ==================== */

interface WarrantyListProps {
  warranties: WarrantyRecord[];
  onNavigate: (view: RouteView) => void;
}

export const WarrantyListPage: React.FC<WarrantyListProps> = ({
  warranties,
  onNavigate,
}) => {
  return (
    <RecordsListView
      headers={['Warranty ID', 'Customer', 'Product', 'Status', 'Action']}
      rows={warranties.map((w) => ({
        id: w.id,
        col1: w.id,
        col2: w.customer,
        col3: w.product,
        status: w.status,
        statusTone: 'amber',
      }))}
      onOpenRow={(warrantyId) =>
        onNavigate({ page: 'warranty-detail', warrantyId })
      }
    />
  );
};

interface WarrantyDetailProps {
  warranty: WarrantyRecord;
  onNavigate: (view: RouteView) => void;
}

export const WarrantyDetailPage: React.FC<WarrantyDetailProps> = ({
  warranty,
  onNavigate,
}) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Warranty Details */}
        <section className="rounded-xl border border-[#E5EAF0] bg-white p-6 lg:col-span-8">
          <div className="mb-5 flex items-start justify-between border-b border-[#EAEEF3] pb-4">
            <div>
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Warranty details
              </h2>
              <p className="mt-0.5 text-[12px] text-[#64748B]">
                Warranty {warranty.id}
              </p>
            </div>
            <StatusBadge label={warranty.status} tone="green" />
          </div>

          <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-2">
            <div>
              <div className="text-[11.5px] text-[#64748B]">Customer</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {warranty.customer}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">
                Registered product
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {warranty.product}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">
                Warranty coverage
              </div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {warranty.coverage}
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-[#64748B]">Linked claim</div>
              <div className="mt-1 text-[13.5px] font-semibold text-[#0F172A]">
                {warranty.linkedClaim}
              </div>
            </div>
          </div>
        </section>

        {/* Right Timeline */}
        <div className="lg:col-span-4">
          <ActivityTimelineCard
            steps={[
              {
                title: 'Warranty record created',
                subtitle: warranty.createdAt,
                completed: true,
              },
              {
                title: 'Coverage active',
                subtitle: 'The product has an active warranty.',
                completed: true,
              },
            ]}
            internalNote={warranty.internalNote}
          />
        </div>
      </div>

      {/* Bottom Related Claim Bar */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5EAF0] bg-white px-6 py-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-[13.5px] font-semibold text-[#0F172A]">
            Related claim
          </h3>
          <p className="mt-0.5 text-[12px] text-[#64748B]">
            Open the linked claim to review its progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onNavigate({ page: 'claim-detail', claimId: warranty.linkedClaim })
          }
          className="promec-btn-dark h-9 rounded-lg px-4 text-[12.5px] font-semibold text-white transition-all cursor-pointer"
        >
          Open linked claim
        </button>
      </section>
    </div>
  );
};
