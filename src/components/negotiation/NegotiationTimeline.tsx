import { useState } from 'react';
import { Plus, X, Send, User, Building2 } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { PROPOSER_LABEL, type Proposer } from '@/types';
import { cn } from '@/lib/utils';

export default function NegotiationTimeline() {
  const { selectedCaseId, negotiationMap, addNegotiationRound } = useCaseStore();
  const records = (selectedCaseId && negotiationMap[selectedCaseId]) || [];

  const [showForm, setShowForm] = useState(false);
  const [proposer, setProposer] = useState<Proposer>('institution');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');

  const roundsMap = records.reduce((acc, r) => {
    if (!acc[r.round]) acc[r.round] = [];
    acc[r.round].push(r);
    return acc;
  }, {} as Record<number, typeof records>);
  const roundNumbers = Object.keys(roundsMap)
    .map(Number)
    .sort((a, b) => a - b);

  const handleSubmit = () => {
    if (!selectedCaseId) return;
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum < 0) return;
    if (!reason.trim()) return;

    addNegotiationRound(selectedCaseId, {
      proposer,
      amount: amountNum,
      reason: reason.trim(),
      proposedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      operator: '当前用户',
      round: 0,
    });

    setAmount('');
    setReason('');
    setShowForm(false);
  };

  if (!selectedCaseId) {
    return (
      <div className="flex items-center justify-center h-full text-paper-500 text-sm py-8">
        请选择案件
      </div>
    );
  }

  return (
    <div className="p-4">
      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-paper-500">
          <div className="w-12 h-12 rounded-full bg-paper-100 flex items-center justify-center mb-3">
            <Send className="w-6 h-6 text-paper-400" />
          </div>
          <div className="text-sm">暂无协商记录</div>
          <div className="text-xs text-paper-400 mt-1">点击下方按钮新增第一轮报价</div>
        </div>
      ) : (
        <div className="relative">
          {roundNumbers.map((rn) => {
            const roundRecords = roundsMap[rn];
            const customerRec = roundRecords.find((r) => r.proposer === 'customer');
            const institutionRec = roundRecords.find((r) => r.proposer === 'institution');

            return (
              <div key={rn} className="relative pb-6 last:pb-0">
                <div className="flex items-center justify-center mb-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-100 text-brand-700 text-xs font-semibold rounded-full border border-brand-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                    第 {rn} 轮
                  </div>
                </div>

                <div className="absolute left-1/2 top-10 bottom-0 w-px bg-paper-300 -translate-x-1/2" />

                <div className="grid grid-cols-2 gap-4">
                  {customerRec ? (
                    <div className="relative">
                      <div className="mr-3 border-2 border-red-200 bg-red-50/60 rounded-md p-3 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                              <User className="w-3.5 h-3.5 text-red-600" />
                            </div>
                            <span className="text-xs font-medium text-red-700">{PROPOSER_LABEL.customer}</span>
                          </div>
                          <div className="font-mono text-lg font-bold text-red-600">
                            {formatCurrency(customerRec.amount)}
                          </div>
                        </div>
                        <p className="text-xs text-brand-900/80 leading-relaxed mb-2">
                          {customerRec.reason}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-paper-500">
                          <span>{customerRec.operator}</span>
                          <span>{formatDate(customerRec.proposedAt)}</span>
                        </div>
                      </div>
                      <div className="absolute top-4 -right-1 w-2 h-2 rotate-45 bg-red-50/60 border-r-2 border-t-2 border-red-200" />
                    </div>
                  ) : (
                    <div className="mr-3 h-full flex items-center justify-center text-xs text-paper-400 italic">
                      （顾客方本轮未报价）
                    </div>
                  )}

                  {institutionRec ? (
                    <div className="relative">
                      <div className="ml-3 border-2 border-brand-200 bg-brand-50/60 rounded-md p-3 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-mono text-lg font-bold text-brand-600">
                            {formatCurrency(institutionRec.amount)}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-medium text-brand-700">{PROPOSER_LABEL.institution}</span>
                            <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center">
                              <Building2 className="w-3.5 h-3.5 text-brand-600" />
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-brand-900/80 leading-relaxed mb-2">
                          {institutionRec.reason}
                        </p>
                        <div className="flex items-center justify-between text-[11px] text-paper-500">
                          <span>{formatDate(institutionRec.proposedAt)}</span>
                          <span>{institutionRec.operator}</span>
                        </div>
                      </div>
                      <div className="absolute top-4 -left-1 w-2 h-2 rotate-45 bg-brand-50/60 border-l-2 border-b-2 border-brand-200" />
                    </div>
                  ) : (
                    <div className="ml-3 h-full flex items-center justify-center text-xs text-paper-400 italic">
                      （机构方本轮未报价）
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div className="mt-4 border border-paper-300 rounded-md bg-paper-50 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="font-semibold text-sm text-brand-900">新增报价</div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1 rounded hover:bg-paper-200 text-paper-500"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-brand-700 mb-1">报价方</label>
              <select
                value={proposer}
                onChange={(e) => setProposer(e.target.value as Proposer)}
                className="w-full px-2.5 py-1.5 border border-paper-300 rounded text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-400/50 focus:border-brand-400"
              >
                <option value="customer">{PROPOSER_LABEL.customer}</option>
                <option value="institution">{PROPOSER_LABEL.institution}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-700 mb-1">报价金额</label>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-paper-500 font-mono text-sm">¥</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  className="w-full pl-7 pr-2.5 py-1.5 border border-paper-300 rounded text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-brand-400/50 focus:border-brand-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-brand-700 mb-1">报价理由</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="请输入报价理由说明..."
                rows={3}
                className="w-full px-2.5 py-1.5 border border-paper-300 rounded text-sm bg-white resize-none focus:outline-none focus:ring-2 focus:ring-brand-400/50 focus:border-brand-400"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-3 py-1.5 text-xs font-medium text-brand-700 border border-paper-300 rounded hover:bg-paper-100 transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className={cn(
                  'inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white rounded transition-colors',
                  proposer === 'customer'
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'bg-brand-600 hover:bg-brand-700'
                )}
              >
                <Send className="w-3.5 h-3.5" />
                提交报价
              </button>
            </div>
          </div>
        </div>
      )}

      {!showForm && (
        <div className="mt-4 pt-3 border-t border-paper-200">
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 border-2 border-dashed border-brand-300 text-brand-600 text-sm font-medium rounded hover:bg-brand-50 hover:border-brand-400 transition-colors"
          >
            <Plus className="w-4 h-4" />
            新增报价
          </button>
        </div>
      )}
    </div>
  );
}
