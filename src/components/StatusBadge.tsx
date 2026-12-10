import React from 'react';

export type BadgeTone = 'amber' | 'green' | 'blue' | 'rose' | 'slate';

const TONE_MAP: Record<string, BadgeTone> = {
  Processing: 'amber',
  'Awaiting review': 'amber',
  'Awaiting dispatch': 'amber',
  'Ready to initiate': 'amber',
  'Needs follow-up': 'amber',
  'Info requested': 'amber',
  'Pending confirmation': 'amber',
  Pending: 'amber',
  'Pending payment': 'slate',
  Completed: 'green',
  Complete: 'green',
  Contacted: 'green',
  Approved: 'green',
  Dispatched: 'green',
  'In transit': 'blue',
  Current: 'blue',
  '3 unread': 'blue',
  Cancelled: 'rose',
  Declined: 'rose',
};

const TONE_CLASSES: Record<BadgeTone, string> = {
  amber: 'bg-[#FDF0DF] text-[#9A5B13]',
  green: 'bg-[#DCF3E6] text-[#157F4B]',
  blue: 'bg-[#E6EDFC] text-[#3758B8]',
  rose: 'bg-[#FCE7E9] text-[#A82433]',
  slate: 'bg-[#F1F5F9] text-[#475569]',
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone,
  className = '',
}) => {
  const resolvedTone =
    tone ??
    TONE_MAP[label] ??
    (label.endsWith('unread') ? 'blue' : 'slate');
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] font-medium leading-none whitespace-nowrap ${TONE_CLASSES[resolvedTone]} ${className}`}
    >
      {label}
    </span>
  );
};
