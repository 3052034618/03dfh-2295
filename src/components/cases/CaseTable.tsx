import { useCaseStore } from '@/store/useCaseStore';
import {
  RISK_LEVEL_LABEL,
  CASE_STATUS_LABEL,
  type RiskLevel,
  type CaseStatus,
  type CaseRecord,
} from '@/types';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

const RISK_BAR_COLORS: Record<RiskLevel, string> = {
  critical: 'bg-risk-critical',
  high: 'bg-risk-high',
  medium: 'bg-risk-medium',
  low: 'bg-risk-low',
};

const RISK_BADGE_CLASS: Record<RiskLevel, string> = {
  critical: 'badge-critical',
  high: 'badge-high',
  medium: 'badge-medium',
  low: 'badge-low',
};

const STATUS_BADGE_CLASS: Record<CaseStatus, string> = {
  pending: 'badge bg-amber-500 text-white',
  negotiating: 'badge bg-sky-500 text-white',
  approving: 'badge bg-violet-500 text-white',
  closed: 'badge bg-slate-500 text-white',
  escalated: 'badge bg-rose-600 text-white',
};

interface ColumnDef {
  key: string;
  label: string;
  className?: string;
  width?: string;
}

const COLUMNS: ColumnDef[] = [
  { key: 'id', label: '案件编号', className: 'font-mono-num', width: 'w-32' },
  { key: 'customer', label: '顾客姓名', width: 'w-20' },
  { key: 'riskLevel', label: '风险等级', width: 'w-20' },
  { key: 'storeName', label: '门店', width: 'w-36' },
  { key: 'doctorName', label: '主诊医生', width: 'w-32' },
  { key: 'totalAmount', label: '消费金额', className: 'font-mono-num text-right', width: 'w-24' },
  { key: 'claimAmount', label: '顾客主张', className: 'font-mono-num text-right', width: 'w-24' },
  { key: 'status', label: '状态', width: 'w-20' },
  { key: 'createdAt', label: '创建时间', className: 'text-paper-500', width: 'w-32' },
  { key: 'actions', label: '操作', width: 'w-16' },
];

export default function CaseTable() {
  const getFilteredCases = useCaseStore((s) => s.getFilteredCases);
  const selectedCaseId = useCaseStore((s) => s.selectedCaseId);
  const setSelectedCase = useCaseStore((s) => s.setSelectedCase);

  const filteredCases = getFilteredCases();

  const renderCell = (c: CaseRecord, col: ColumnDef) => {
    switch (col.key) {
      case 'id':
        return <span className={col.className}>{c.id}</span>;
      case 'customer':
        return <span>{c.customer.name}</span>;
      case 'riskLevel':
        return (
          <span className={RISK_BADGE_CLASS[c.riskLevel]}>
            {RISK_LEVEL_LABEL[c.riskLevel]}
          </span>
        );
      case 'storeName':
        return <span className="text-brand-800">{c.storeName}</span>;
      case 'doctorName':
        return <span>{c.doctorName}</span>;
      case 'totalAmount':
        return (
          <span className={col.className}>
            {formatCurrency(c.totalAmount)}
          </span>
        );
      case 'claimAmount':
        return (
          <span className={cn(col.className, 'text-risk-high font-semibold')}>
            {formatCurrency(c.claimAmount)}
          </span>
        );
      case 'status':
        return (
          <span className={STATUS_BADGE_CLASS[c.status]}>
            {CASE_STATUS_LABEL[c.status]}
          </span>
        );
      case 'createdAt':
        return <span className={col.className}>{formatDate(c.createdAt)}</span>;
      case 'actions':
        return (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedCase(c.id);
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[12px]
                         text-brand-700 hover:bg-brand-50 hover:text-brand-800
                         border border-transparent hover:border-brand-200 transition-colors"
            >
              <Eye className="w-3 h-3" />
              <span>查看</span>
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-full overflow-auto">
      <table className="w-full text-[12.5px] border-collapse">
        <thead className="sticky top-0 z-10 bg-paper-100 border-b border-paper-300">
          <tr>
            <th className="w-1 shrink-0"></th>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-2 py-2 text-left font-semibold text-paper-500 text-[11.5px]',
                  'whitespace-nowrap border-r border-paper-200 last:border-r-0',
                  col.width
                )}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filteredCases.length === 0 ? (
            <tr>
              <td
                colSpan={COLUMNS.length + 1}
                className="px-4 py-12 text-center text-paper-400 text-[13px]"
              >
                暂无符合条件的案件数据
              </td>
            </tr>
          ) : (
            filteredCases.map((c) => {
              const isSelected = selectedCaseId === c.id;
              return (
                <tr
                  key={c.id}
                  onClick={() => setSelectedCase(c.id)}
                  className={cn(
                    'group cursor-pointer border-b border-paper-200/70 transition-colors',
                    isSelected
                      ? 'bg-brand-50/60 border-l-4 border-l-brand-700'
                      : 'hover:bg-paper-50/80 border-l-4 border-l-transparent'
                  )}
                >
                  <td className="w-1 shrink-0 align-top py-0">
                    <div
                      className={cn(
                        'w-[3px] h-full min-h-[40px]',
                        RISK_BAR_COLORS[c.riskLevel]
                      )}
                    />
                  </td>
                  {COLUMNS.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-2 py-1.5 align-middle whitespace-nowrap',
                        'border-r border-paper-100 last:border-r-0'
                      )}
                    >
                      {renderCell(c, col)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
