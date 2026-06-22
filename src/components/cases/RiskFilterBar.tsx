import { useMemo } from 'react';
import { useCaseStore } from '@/store/useCaseStore';
import {
  RISK_LEVEL_LABEL,
  CASE_STATUS_LABEL,
  type RiskLevel,
  type CaseStatus,
} from '@/types';
import { Search, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

const RISK_LEVELS: RiskLevel[] = ['critical', 'high', 'medium', 'low'];
const CASE_STATUSES: CaseStatus[] = ['pending', 'negotiating', 'approving', 'closed', 'escalated'];

const RISK_PILL_STYLES: Record<RiskLevel, { active: string; inactive: string }> = {
  critical: {
    active: 'bg-risk-critical border-risk-critical text-white',
    inactive: 'bg-white border-paper-300 text-risk-critical hover:border-risk-critical hover:bg-risk-critical/5',
  },
  high: {
    active: 'bg-risk-high border-risk-high text-white',
    inactive: 'bg-white border-paper-300 text-risk-high hover:border-risk-high hover:bg-risk-high/5',
  },
  medium: {
    active: 'bg-risk-medium border-risk-medium text-white',
    inactive: 'bg-white border-paper-300 text-risk-medium hover:border-risk-medium hover:bg-risk-medium/5',
  },
  low: {
    active: 'bg-risk-low border-risk-low text-white',
    inactive: 'bg-white border-paper-300 text-risk-low hover:border-risk-low hover:bg-risk-low/5',
  },
};

const STATUS_BADGE_STYLES: Record<CaseStatus, { active: string; inactive: string }> = {
  pending: {
    active: 'bg-amber-500 border-amber-500 text-white',
    inactive: 'bg-white border-paper-300 text-amber-600 hover:border-amber-400 hover:bg-amber-50',
  },
  negotiating: {
    active: 'bg-sky-500 border-sky-500 text-white',
    inactive: 'bg-white border-paper-300 text-sky-600 hover:border-sky-400 hover:bg-sky-50',
  },
  approving: {
    active: 'bg-violet-500 border-violet-500 text-white',
    inactive: 'bg-white border-paper-300 text-violet-600 hover:border-violet-400 hover:bg-violet-50',
  },
  closed: {
    active: 'bg-slate-500 border-slate-500 text-white',
    inactive: 'bg-white border-paper-300 text-slate-600 hover:border-slate-400 hover:bg-slate-50',
  },
  escalated: {
    active: 'bg-rose-600 border-rose-600 text-white',
    inactive: 'bg-white border-paper-300 text-rose-600 hover:border-rose-400 hover:bg-rose-50',
  },
};

interface StatCardDef {
  key: 'pending' | 'negotiating' | 'approving' | 'closed' | 'critical';
  label: string;
  color: string;
}

const STAT_CARDS: StatCardDef[] = [
  { key: 'pending', label: '待处理', color: 'text-amber-600' },
  { key: 'negotiating', label: '协商中', color: 'text-sky-600' },
  { key: 'approving', label: '待审批', color: 'text-violet-600' },
  { key: 'closed', label: '已结案', color: 'text-slate-600' },
  { key: 'critical', label: '高危案件', color: 'text-risk-high' },
];

export default function RiskFilterBar() {
  const filters = useCaseStore((s) => s.filters);
  const setFilterRisk = useCaseStore((s) => s.setFilterRisk);
  const setFilterStatus = useCaseStore((s) => s.setFilterStatus);
  const setFilterStore = useCaseStore((s) => s.setFilterStore);
  const setFilterKeyword = useCaseStore((s) => s.setFilterKeyword);
  const resetFilters = useCaseStore((s) => s.resetFilters);
  const getCaseStats = useCaseStore((s) => s.getCaseStats);
  const cases = useCaseStore((s) => s.cases);

  const stats = getCaseStats();

  const storeOptions = useMemo<string[]>(() => {
    const set = new Set<string>(cases.map((c) => c.storeName));
    return Array.from(set);
  }, [cases]);

  const toggleRisk = (level: RiskLevel) => {
    const has = filters.riskLevels.includes(level);
    setFilterRisk(has ? filters.riskLevels.filter((r) => r !== level) : [...filters.riskLevels, level]);
  };

  const toggleStatus = (status: CaseStatus) => {
    const has = filters.statuses.includes(status);
    setFilterStatus(has ? filters.statuses.filter((s) => s !== status) : [...filters.statuses, status]);
  };

  return (
    <div className="flex flex-col gap-2 px-3 py-2 border-b border-paper-300 bg-paper-50/50">
      <div className="grid grid-cols-5 gap-2">
        {STAT_CARDS.map((card) => (
          <div
            key={card.key}
            className="stat-card py-1.5 px-2 flex flex-col items-start justify-center"
          >
            <span className="text-[11px] text-paper-500 leading-none mb-1">{card.label}</span>
            <span
              className={cn(
                'font-mono-num text-[20px] font-bold leading-none',
                card.color
              )}
            >
              {stats[card.key]}
            </span>
          </div>
        ))}
      </div>

      <div className="divider-hairline" />

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2 py-1.5">
          <span className="label-colon w-16 shrink-0">风险等级</span>
          <div className="flex flex-wrap items-center gap-1">
            {RISK_LEVELS.map((level) => {
              const isActive = filters.riskLevels.includes(level);
              const styles = RISK_PILL_STYLES[level];
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => toggleRisk(level)}
                  className={cn(
                    'tag-pill',
                    isActive ? styles.active : styles.inactive
                  )}
                >
                  {RISK_LEVEL_LABEL[level]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 py-1.5">
          <span className="label-colon w-16 shrink-0">案件状态</span>
          <div className="flex flex-wrap items-center gap-1">
            {CASE_STATUSES.map((status) => {
              const isActive = filters.statuses.includes(status);
              const styles = STATUS_BADGE_STYLES[status];
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => toggleStatus(status)}
                  className={cn(
                    'tag-pill',
                    isActive ? styles.active : styles.inactive
                  )}
                >
                  {CASE_STATUS_LABEL[status]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 py-1.5">
          <span className="label-colon w-16 shrink-0">所属门店</span>
          <select
            value={filters.storeName}
            onChange={(e) => setFilterStore(e.target.value)}
            className="form-input w-56 shrink-0"
          >
            <option value="">全部门店</option>
            {storeOptions.map((store) => (
              <option key={store} value={store}>
                {store}
              </option>
            ))}
          </select>

          <div className="flex-1 flex items-center gap-2 justify-end">
            <div className="relative w-60 shrink-0">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-paper-400" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => setFilterKeyword(e.target.value)}
                placeholder="搜索案件编号/姓名/门店/医生"
                className="form-input pl-7 pr-2"
              />
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-ghost"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重置</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
