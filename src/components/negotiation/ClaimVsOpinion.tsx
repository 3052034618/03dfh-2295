import { useState } from 'react';
import { Tag, Check } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { formatCurrency } from '@/utils/formatters';
import { cn } from '@/lib/utils';

export default function ClaimVsOpinion() {
  const { selectedCaseId, cases, setBottomLineAmount } = useCaseStore();
  const selectedCase = cases.find((c) => c.id === selectedCaseId);

  const [bottomLineInput, setBottomLineInput] = useState<string>(
    selectedCase?.bottomLineAmount?.toString() || ''
  );

  if (!selectedCase) {
    return (
      <div className="flex items-center justify-center h-full text-paper-500 text-sm py-8">
        请选择案件
      </div>
    );
  }

  const claimAmount = selectedCase.claimAmount || 0;
  const opinionAmount = selectedCase.initialOpinionAmount || 0;
  const diff = claimAmount - opinionAmount;
  const currentBottomLine = selectedCase.bottomLineAmount;

  const handleConfirmBottomLine = () => {
    const amount = parseFloat(bottomLineInput);
    if (!isNaN(amount) && amount >= 0) {
      setBottomLineAmount(selectedCase.id, amount);
    }
  };

  return (
    <div className="p-4">
      <div className="flex items-stretch gap-3">
        <div className="flex-1 border-2 border-red-200 rounded-md bg-red-50/40 p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <div className="w-1.5 h-4 bg-red-500 rounded-sm" />
            <span className="font-semibold text-sm text-red-700">顾客主张</span>
          </div>
          <div className="mb-3">
            <div className="text-xs text-red-500/70 mb-0.5">主张金额</div>
            <div className="font-mono text-2xl font-bold text-red-600">
              {formatCurrency(claimAmount)}
            </div>
          </div>
          <div className="mb-3">
            <div className="text-xs text-red-500/70 mb-1">主张理由</div>
            <p className="text-sm text-brand-900/80 leading-relaxed">
              {selectedCase.customerClaimReason || '暂无'}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded">
              <Tag className="w-3 h-3" />
              顾客诉求
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 px-1 py-2">
          <div className="flex-1 w-px bg-gradient-to-b from-red-300 via-paper-300 to-brand-400 rounded-full" />
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-red-200 to-brand-300 rounded-full blur-sm opacity-60" />
            <div className="relative w-10 h-10 flex items-center justify-center bg-white border border-paper-300 rounded-full shadow-sm">
              <span className="font-serif font-bold text-sm text-brand-700">VS</span>
            </div>
          </div>
          <div className="flex-1 w-px bg-gradient-to-b from-red-300 via-paper-300 to-brand-400 rounded-full" />
          <div className={cn(
            'px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap',
            diff > 0 ? 'bg-red-100 text-red-700' : diff < 0 ? 'bg-green-100 text-green-700' : 'bg-paper-200 text-paper-600'
          )}>
            差额 {formatCurrency(Math.abs(diff))}
          </div>
        </div>

        <div className="flex-1 border-2 border-brand-300 rounded-md bg-brand-50/40 p-4">
          <div className="flex items-center gap-1.5 mb-3">
            <div className="w-1.5 h-4 bg-brand-500 rounded-sm" />
            <span className="font-semibold text-sm text-brand-700">机构意见</span>
          </div>
          <div className="mb-3">
            <div className="text-xs text-brand-500/70 mb-0.5">初步意见金额</div>
            <div className="font-mono text-2xl font-bold text-brand-600">
              {formatCurrency(opinionAmount)}
            </div>
          </div>
          <div className="mb-3">
            <div className="text-xs text-brand-500/70 mb-1">机构意见</div>
            <p className="text-sm text-brand-900/80 leading-relaxed">
              {selectedCase.institutionOpinion || '暂无'}
            </p>
          </div>
          <div>
            <div className="text-xs text-brand-500/70 mb-1">底线金额设置</div>
            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-brand-500 font-mono text-sm">¥</span>
                <input
                  type="number"
                  value={bottomLineInput}
                  onChange={(e) => setBottomLineInput(e.target.value)}
                  className="w-full pl-7 pr-2.5 py-1.5 border border-brand-300 rounded text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-brand-400/50 focus:border-brand-400"
                  placeholder="输入底线金额"
                  min="0"
                />
              </div>
              <button
                type="button"
                onClick={handleConfirmBottomLine}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium rounded transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
                确认
              </button>
            </div>
            {currentBottomLine !== undefined && currentBottomLine > 0 && (
              <div className="mt-1.5 text-xs text-brand-600">
                当前底线：<span className="font-mono font-semibold">{formatCurrency(currentBottomLine)}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
