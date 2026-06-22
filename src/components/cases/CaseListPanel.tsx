import PanelFrame from '@/components/workbench/PanelFrame';
import { FolderKanban } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { RISK_LEVEL_LABEL, CASE_STATUS_LABEL, type RiskLevel, type CaseStatus } from '@/types';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/lib/utils';

export default function CaseListPanel() {
  const { cases, selectedCaseId, setSelectedCase, getFilteredCases, filters, setFilterRisk, setFilterStatus, setFilterKeyword, resetFilters } = useCaseStore();
  const filtered = getFilteredCases();

  function toggleRiskLevel(lvl: RiskLevel) {
    const has = filters.riskLevels.includes(lvl);
    setFilterRisk(has ? filters.riskLevels.filter((l) => l !== lvl) : [...filters.riskLevels, lvl]);
  }

  function toggleStatus(st: CaseStatus) {
    const has = filters.statuses.includes(st);
    setFilterStatus(has ? filters.statuses.filter((s) => s !== st) : [...filters.statuses, st]);
  }

  return (
    <PanelFrame icon={FolderKanban} title="案件列表" panelKey="cases">
      <div className="p-3 space-y-3">
        <div className="space-y-2">
          <input
            type="text"
            placeholder="搜索编号/顾客/门店/医师..."
            className="form-input"
            value={filters.keyword}
            onChange={(e) => setFilterKeyword(e.target.value)}
          />
          <div className="flex flex-wrap gap-1">
            {(['critical', 'high', 'medium', 'low'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => toggleRiskLevel(lvl)}
                className={cn(
                  'badge cursor-pointer transition-colors',
                  filters.riskLevels.includes(lvl)
                    ? `badge-${lvl}`
                    : 'bg-white border border-paper-300 text-paper-600 hover:border-brand-400'
                )}
              >
                {RISK_LEVEL_LABEL[lvl]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {(['pending', 'negotiating', 'approving', 'closed', 'escalated'] as const).map((st) => (
              <button
                key={st}
                onClick={() => toggleStatus(st)}
                className={cn(
                  'badge cursor-pointer transition-colors text-paper-600',
                  filters.statuses.includes(st)
                    ? 'bg-brand-700 text-white border border-brand-700'
                    : 'bg-white border border-paper-300 hover:border-brand-400'
                )}
              >
                {CASE_STATUS_LABEL[st]}
              </button>
            ))}
            {(filters.riskLevels.length || filters.statuses.length || filters.keyword) ? (
              <button onClick={resetFilters} className="badge bg-paper-200 text-paper-600 cursor-pointer hover:bg-paper-300">
                清除筛选
              </button>
            ) : null}
          </div>
        </div>

        <div className="text-[11px] text-paper-500">
          共 {filtered.length} / {cases.length} 件
        </div>

        <div className="space-y-2 overflow-auto pr-1">
          {filtered.map((c) => {
            const selected = c.id === selectedCaseId;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedCase(c.id)}
                className={cn(
                  'p-2.5 rounded border cursor-pointer transition-all duration-150',
                  selected
                    ? 'bg-brand-50 border-brand-400 shadow-sm'
                    : 'bg-white border-paper-300 hover:border-brand-300 hover:bg-paper-50'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-mono-num text-[13px] font-semibold text-brand-800">{c.id}</div>
                  <span className={`badge badge-${c.riskLevel}`}>{RISK_LEVEL_LABEL[c.riskLevel]}</span>
                </div>
                <div className="mt-1 text-[12px] font-medium text-brand-700">{c.customer.name}</div>
                <div className="mt-0.5 text-[11px] text-paper-500 truncate">{c.storeName} · {c.doctorName}</div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className={cn(
                    'badge',
                    c.status === 'closed' ? 'bg-paper-200 text-paper-700'
                    : c.status === 'escalated' ? 'bg-risk-critical/15 text-risk-critical'
                    : 'bg-brand-700/15 text-brand-700'
                  )}>{CASE_STATUS_LABEL[c.status]}</span>
                  <span className="text-[10px] text-paper-400">{formatDate(c.createdAt, false)}</span>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-8 text-center text-paper-400 text-sm">暂无匹配案件</div>
          )}
        </div>
      </div>
    </PanelFrame>
  );
}
