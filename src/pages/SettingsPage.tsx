import React from 'react';

interface SettingsPageProps {
  onResetPassword: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  onResetPassword,
}) => {
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-[#E5EAF0] bg-white p-6">
        <h2 className="mb-5 text-[16px] font-semibold text-[#0F172A]">
          Admin account
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 max-w-[680px]">
          <div>
            <div className="text-[12px] text-[#64748B]">Account</div>
            <div className="mt-1 text-[14px] font-semibold text-[#0F172A]">
              Operations
            </div>
          </div>
          <div>
            <div className="text-[12px] text-[#64748B]">Workspace</div>
            <div className="mt-1 text-[14px] font-semibold text-[#0F172A]">
              PROMEC Admin
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5EAF0] bg-white p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            Sign-in and security
          </h2>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Reset the password for your admin account.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetPassword}
          className="h-9 shrink-0 rounded-lg bg-[#EEF1F5] px-4 text-[13px] font-semibold text-[#0F172A] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
        >
          Reset password
        </button>
      </section>
    </div>
  );
};
