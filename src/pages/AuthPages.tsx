import React, { useState } from 'react';
import { PromecLogo } from '../components/PromecLogo';

interface AuthPagesProps {
  mode: 'login' | 'reset-password' | 'reset-sent';
  onLogin: () => void;
  onForgotPassword: () => void;
  onSendReset: () => void;
  onBackToLogin: () => void;
}

export const AuthPages: React.FC<AuthPagesProps> = ({
  mode,
  onLogin,
  onForgotPassword,
  onSendReset,
  onBackToLogin,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSendReset();
  };

  return (
    <div className="flex min-h-screen bg-white p-4">
      {/* Left Gradient Showcase Card */}
      <div className="hidden w-[49%] shrink-0 items-center justify-center rounded-2xl promec-auth-gradient relative overflow-hidden md:flex">
        <div className="pointer-events-none absolute -top-36 -left-20 h-[520px] w-[580px] rounded-full bg-white/70 blur-xl" />
        <div className="relative z-10">
          <PromecLogo size="lg" />
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="mb-8 md:hidden">
          <PromecLogo size="lg" />
        </div>

        {mode === 'login' && (
          <div className="w-full max-w-[330px]">
            <div className="mb-6 text-center">
              <h1 className="text-[22px] font-semibold tracking-tight text-[#0F172A]">
                Admin log in
              </h1>
              <p className="mt-1.5 text-[12.5px] text-[#64748B]">
                Sign in with your work account.
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Work email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-[13px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition-colors focus:border-[#94A3B8]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-[13px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition-colors focus:border-[#94A3B8]"
                />
              </div>

              <button
                type="submit"
                className="promec-btn-dark mt-2 h-10 w-full rounded-lg text-[13px] font-medium text-white shadow-sm transition-all cursor-pointer"
              >
                Log in
              </button>
            </form>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-[12.5px] font-medium text-[#2955A6] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
          </div>
        )}

        {mode === 'reset-password' && (
          <div className="w-full max-w-[330px]">
            <div className="mb-6 text-center">
              <h1 className="text-[22px] font-semibold tracking-tight text-[#0F172A]">
                Reset password
              </h1>
              <p className="mt-1.5 text-[12.5px] text-[#64748B]">
                We&apos;ll send a reset link to your work email.
              </p>
            </div>

            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Work email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-[13px] text-[#0F172A] placeholder-[#94A3B8] outline-none transition-colors focus:border-[#94A3B8]"
                />
              </div>

              <button
                type="submit"
                className="promec-btn-dark h-10 w-full rounded-lg text-[13px] font-medium text-white shadow-sm transition-all cursor-pointer"
              >
                Send reset link
              </button>
            </form>

            <div className="mt-4 border-t border-[#EAEEF3] pt-4 text-center">
              <button
                type="button"
                onClick={onBackToLogin}
                className="text-[12.5px] font-medium text-[#2955A6] hover:underline cursor-pointer"
              >
                Back to log in
              </button>
            </div>
          </div>
        )}

        {mode === 'reset-sent' && (
          <div className="w-full max-w-[330px]">
            <div className="mb-6 text-center">
              <h1 className="text-[22px] font-semibold tracking-tight text-[#0F172A]">
                Reset link requested
              </h1>
              <p className="mt-1.5 text-[12.5px] text-[#64748B]">
                Check your work inbox for the next step.
              </p>
            </div>

            <button
              type="button"
              onClick={onBackToLogin}
              className="promec-btn-dark h-10 w-full rounded-lg text-[13px] font-medium text-white shadow-sm transition-all cursor-pointer"
            >
              Back to log in
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
