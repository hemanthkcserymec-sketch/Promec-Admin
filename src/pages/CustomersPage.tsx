import React, { useMemo, useState } from 'react';
import { ChevronDown, Filter, Search } from 'lucide-react';
import { ActionIconButton } from '../components/ActionIconButton';
import type { CustomerRecord } from '../types';

interface CustomersPageProps {
  customers: CustomerRecord[];
  activeTab: 'all' | 'new-signins';
  onTabChange: (tab: 'all' | 'new-signins') => void;
  onUpdateFollowUp: (
    customerId: string,
    followUp: 'Needs follow-up' | 'Contacted'
  ) => void;
}

export const CustomersPage: React.FC<CustomersPageProps> = ({
  customers,
  activeTab,
  onTabChange,
  onUpdateFollowUp,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [followUpFilter, setFollowUpFilter] = useState<
    'all' | 'Needs follow-up' | 'Contacted'
  >('all');

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base =
      activeTab === 'all'
        ? customers
        : customers.filter((c) => c.isNewSignIn);

    return base.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q);
      const matchesFollowUp =
        activeTab === 'all' ||
        followUpFilter === 'all' ||
        c.followUp === followUpFilter;
      return matchesSearch && matchesFollowUp;
    });
  }, [customers, activeTab, searchQuery, followUpFilter]);

  const cycleFollowUpFilter = () => {
    if (followUpFilter === 'all') setFollowUpFilter('Needs follow-up');
    else if (followUpFilter === 'Needs follow-up')
      setFollowUpFilter('Contacted');
    else setFollowUpFilter('all');
  };

  return (
    <div className="space-y-4">
      {/* Tabs + Search / Filter Row */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#EAEEF3] sm:flex-row sm:items-end">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onTabChange('all')}
            className={`border-b-2 pb-3 text-[13px] font-medium transition-colors cursor-pointer ${
              activeTab === 'all'
                ? 'border-[#0F172A] font-semibold text-[#0F172A]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            All customers
          </button>
          <button
            type="button"
            onClick={() => onTabChange('new-signins')}
            className={`border-b-2 pb-3 text-[13px] font-medium transition-colors cursor-pointer ${
              activeTab === 'new-signins'
                ? 'border-[#0F172A] font-semibold text-[#0F172A]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            New sign-ins
          </button>
        </div>

        <div className="flex items-center gap-2 pb-2">
          <div className="relative w-full sm:w-[240px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, email or phone"
              className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white pl-9 pr-3 text-[12.5px] text-[#0F172A] placeholder-[#64748B] outline-none focus:border-[#94A3B8]"
            />
          </div>
          <button
            type="button"
            onClick={cycleFollowUpFilter}
            title={
              followUpFilter === 'all'
                ? 'Filter customers'
                : `Filtered: ${followUpFilter}`
            }
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              followUpFilter !== 'all'
                ? 'border-[#0F172A] bg-[#F1F5F9] text-[#0F172A]'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
            }`}
          >
            <Filter className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E5EAF0] bg-white">
        {activeTab === 'all' ? (
          <table className="w-full border-collapse text-left whitespace-nowrap">
            <thead>
              <tr className="border-b border-[#E5EAF0] bg-[#F4F6F9] text-[12px] font-medium text-[#475569]">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 font-medium">Last sign-in (IST)</th>
                <th className="px-5 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEEF3] text-[13px]">
              {filteredCustomers.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-[#F8FAFC]">
                  <td className="px-5 py-4 font-semibold text-[#0F172A]">
                    {c.name}
                  </td>
                  <td className="px-5 py-4 text-[#334155]">{c.email}</td>
                  <td className="px-5 py-4 text-[#334155]">{c.phone}</td>
                  <td className="px-5 py-4 text-[#334155]">{c.location}</td>
                  <td className="px-5 py-4 text-[#334155]">{c.lastSignIn}</td>
                  <td className="px-5 py-4 text-right">
                    <ActionIconButton ariaLabel={`View ${c.name}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full border-collapse text-left whitespace-nowrap">
            <thead>
              <tr className="border-b border-[#E5EAF0] bg-[#F4F6F9] text-[12px] font-medium text-[#475569]">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">First sign-in (IST)</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Follow-up</th>
                <th className="px-5 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEEF3] text-[13px]">
              {filteredCustomers.map((c) => {
                const isContacted = c.followUp === 'Contacted';
                return (
                  <tr
                    key={c.id}
                    className="transition-colors hover:bg-[#F8FAFC]"
                  >
                    <td className="px-5 py-4 font-semibold text-[#0F172A]">
                      {c.name}
                    </td>
                    <td className="px-5 py-4 text-[#334155]">
                      {c.firstSignIn}
                    </td>
                    <td className="px-5 py-4 text-[#334155]">{c.email}</td>
                    <td className="px-5 py-4 text-[#334155]">{c.phone}</td>
                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateFollowUp(
                            c.id,
                            isContacted ? 'Needs follow-up' : 'Contacted'
                          )
                        }
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-medium transition-opacity hover:opacity-90 cursor-pointer ${
                          isContacted
                            ? 'bg-[#DCF3E6] text-[#157F4B]'
                            : 'bg-[#FDF0DF] text-[#9A5B13]'
                        }`}
                      >
                        <span>{c.followUp ?? 'Needs follow-up'}</span>
                        <ChevronDown className="h-3 w-3 opacity-80" />
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <ActionIconButton ariaLabel={`View ${c.name}`} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
