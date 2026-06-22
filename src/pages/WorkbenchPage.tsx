import TopBar from '@/components/workbench/TopBar';
import CaseListPanel from '@/components/cases/CaseListPanel';
import EvidencePanel from '@/components/evidence/EvidencePanel';
import RiskPanel from '@/components/risk/RiskPanel';
import NegotiationPanel from '@/components/negotiation/NegotiationPanel';
import ApprovalPanel from '@/components/approval/ApprovalPanel';
import ArchivePanel from '@/components/archive/ArchivePanel';
import { useCaseStore, usePanelStore, type PanelKey } from '@/store/useCaseStore';
import { RISK_LEVEL_LABEL, CASE_STATUS_LABEL } from '@/types';
import { cn } from '@/lib/utils';
import { AlertCircle, AlertTriangle, Zap, ChevronRight } from 'lucide-react';

const PANEL_COMPONENTS: Record<PanelKey, React.ComponentType> = {
  cases: CaseListPanel,
  evidence: EvidencePanel,
  risk: RiskPanel,
  negotiation: NegotiationPanel,
  approval: ApprovalPanel,
  archive: ArchivePanel,
};

const PANEL_GRID_CLASS: Record<PanelKey, string> = {
  cases: 'col-span-1 row-span-2',
  evidence: 'col-span-1 row-span-1',
  risk: 'col-span-1 row-span-1',
  negotiation: 'col-span-1 row-span-1',
  approval: 'col-span-1 row-span-1',
  archive: 'col-span-1 row-span-1',
};

export default function WorkbenchPage() {
  const { selectedCaseId, cases } = useCaseStore();
  const { order } = usePanelStore();
  const selectedCase = cases.find((c) => c.id === selectedCaseId);

  const urgentHint = getUrgentHint(selectedCase);

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar />

      <div className="p-3 h-[calc(100vh-52px)] overflow-auto bg-paper-grain">
        {selectedCase ? (
          <div className="mb-3 p-3 rounded-lg bg-white border border-paper-300 shadow-panel flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[15px] font-bold text-brand-800 tracking-wide">{selectedCase.id}</span>
                  <ChevronRight className="w-4 h-4 text-paper-400 flex-shrink-0" />
                  <span className="text-[14px] font-semibold text-brand-700">{selectedCase.customer.name}</span>
                  <span className={`badge badge-${selectedCase.riskLevel} flex-shrink-0`}>
                    {RISK_LEVEL_LABEL[selectedCase.riskLevel]} · {selectedCase.riskScore}分
                  </span>
                  <span className={cn(
                    'badge flex-shrink-0',
                    selectedCase.status === 'closed' ? 'bg-paper-200 text-paper-700'
                    : selectedCase.status === 'escalated' ? 'bg-risk-critical/15 text-risk-critical'
                    : 'bg-brand-700/15 text-brand-700'
                  )}>
                    {CASE_STATUS_LABEL[selectedCase.status]}
                  </span>
                </div>
                <div className="mt-1 text-[12px] text-paper-500 flex items-center gap-3">
                  <span>{selectedCase.storeName}</span>
                  <span className="text-paper-300">|</span>
                  <span>{selectedCase.doctorName}</span>
                  <span className="text-paper-300">|</span>
                  <span>负责人: {selectedCase.handler}</span>
                  <span className="text-paper-300">|</span>
                  <span>创建于 {selectedCase.createdAt}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {urgentHint && (
                <div className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium',
                  urgentHint.level === 'critical' ? 'bg-risk-critical/10 text-risk-critical border border-risk-critical/20'
                  : urgentHint.level === 'high' ? 'bg-risk-high/10 text-risk-high border border-risk-high/20'
                  : 'bg-risk-medium/10 text-risk-medium border border-risk-medium/20'
                )}>
                  {urgentHint.level === 'critical' ? <AlertCircle className="w-4 h-4" />
                    : urgentHint.level === 'high' ? <AlertTriangle className="w-4 h-4" />
                    : <Zap className="w-4 h-4" />}
                  {urgentHint.text}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="mb-3 p-4 rounded-lg bg-white border border-dashed border-paper-300 text-center text-paper-500 text-[13px]">
            👈 请在左侧案件列表中选择一个案件开始处理
          </div>
        )}

        <div
          className="grid grid-cols-3 gap-3 auto-rows-fr"
          style={{
            gridTemplateRows: 'repeat(2, minmax(calc((100vh - 52px) / 2 - 40px), 1fr))',
            minHeight: 'calc(100% - 60px)',
          }}
        >
          {order.map((key) => {
            const Panel = PANEL_COMPONENTS[key];
            return (
              <div key={key} className={cn(PANEL_GRID_CLASS[key], 'min-h-0')}>
                <Panel />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function getUrgentHint(c: ReturnType<typeof useCaseStore.getState>['cases'][number] | undefined) {
  if (!c) return null;
  if (c.riskLevel === 'critical') {
    return { level: 'critical' as const, text: '极高风险案件，需法务立即介入' };
  }
  if (c.riskLevel === 'high') {
    return { level: 'high' as const, text: '高风险案件，建议启动保险预案' };
  }
  if (c.status === 'escalated') {
    return { level: 'high' as const, text: '已升级处理，需区域总监关注' };
  }
  const daysSince = Math.floor((Date.now() - new Date(c.createdAt).getTime()) / (1000 * 60 * 60 * 24));
  if (daysSince >= 7 && c.status !== 'closed') {
    return { level: 'medium' as const, text: `案件已超${daysSince}天未结案，注意处理时效` };
  }
  return null;
}
