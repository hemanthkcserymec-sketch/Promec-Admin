import React from 'react';
import { ActionIconButton } from './ActionIconButton';
import { StatusBadge, type BadgeTone } from './StatusBadge';

export interface ListRecordRow {
  id: string;
  col1: string;
  col2: string;
  col3: string;
  status: string;
  statusTone?: BadgeTone;
}

interface RecordsListViewProps {
  headers: [string, string, string, string, string];
  rows: ListRecordRow[];
  onOpenRow: (id: string) => void;
}

export const RecordsListView: React.FC<RecordsListViewProps> = ({
  headers,
  rows,
  onOpenRow,
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-[14px] font-semibold text-[#0F172A]">All records</h2>
      <div className="overflow-x-auto rounded-xl border border-[#E5EAF0] bg-white">
        <table className="w-full border-collapse text-left whitespace-nowrap">
          <thead>
            <tr className="border-b border-[#E5EAF0] bg-[#F4F6F9] text-[12px] font-medium text-[#475569]">
              <th className="px-5 py-3 font-medium">{headers[0]}</th>
              <th className="px-5 py-3 font-medium">{headers[1]}</th>
              <th className="px-5 py-3 font-medium">{headers[2]}</th>
              <th className="px-5 py-3 font-medium">{headers[3]}</th>
              <th className="px-5 py-3 text-right font-medium">
                {headers[4]}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEEF3] text-[13px]">
            {rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onOpenRow(row.id)}
                className="transition-colors hover:bg-[#F8FAFC] cursor-pointer"
              >
                <td className="px-5 py-4 font-semibold text-[#0F172A]">
                  {row.col1}
                </td>
                <td className="px-5 py-4 text-[#334155]">{row.col2}</td>
                <td className="px-5 py-4 text-[#334155]">{row.col3}</td>
                <td className="px-5 py-4">
                  <StatusBadge label={row.status} tone={row.statusTone} />
                </td>
                <td className="px-5 py-4 text-right">
                  <ActionIconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenRow(row.id);
                    }}
                    ariaLabel={`Open ${row.col1}`}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
