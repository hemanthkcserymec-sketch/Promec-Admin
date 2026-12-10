import React from 'react';
import { Check } from 'lucide-react';

export interface ActivityStep {
  title: string;
  subtitle: string;
  completed: boolean;
}

interface ActivityTimelineCardProps {
  steps: ActivityStep[];
  internalNote: string;
}

export const ActivityTimelineCard: React.FC<ActivityTimelineCardProps> = ({
  steps,
  internalNote,
}) => {
  return (
    <section className="flex h-full flex-col justify-between rounded-xl border border-[#E5EAF0] bg-white p-5">
      <div>
        <h2 className="mb-4 text-[15px] font-semibold text-[#0F172A]">
          Activity timeline
        </h2>

        <div className="space-y-5">
          {steps.map((step, idx) => {
            const isLast = idx === steps.length - 1;
            return (
              <div key={`${step.title}-${idx}`} className="relative flex gap-3">
                {!isLast && (
                  <span className="absolute left-[9px] top-5 h-[calc(100%+4px)] w-[1.5px] bg-[#B7CCF0]" />
                )}
                <span className="relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                  {step.completed ? (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#3B82F6] bg-[#EFF6FF] text-[#2563EB]">
                      <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                    </span>
                  ) : (
                    <span className="h-4 w-4 rounded-full border-[1.75px] border-[#3B82F6] bg-white" />
                  )}
                </span>
                <div>
                  <div className="text-[13px] font-semibold text-[#0F172A]">
                    {step.title}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-[#64748B]">
                    {step.subtitle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-[#F4F6F9] px-4 py-3">
        <div className="text-[12.5px] font-semibold text-[#0F172A]">
          Internal notes
        </div>
        <div className="mt-0.5 text-[12px] text-[#64748B]">{internalNote}</div>
      </div>
    </section>
  );
};
