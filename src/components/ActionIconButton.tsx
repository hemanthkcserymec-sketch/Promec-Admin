import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface ActionIconButtonProps {
  onClick?: (e: React.MouseEvent) => void;
  ariaLabel?: string;
}

export const ActionIconButton: React.FC<ActionIconButtonProps> = ({
  onClick,
  ariaLabel = 'Open record',
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#334155] transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#0F172A] cursor-pointer"
    >
      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
    </button>
  );
};
