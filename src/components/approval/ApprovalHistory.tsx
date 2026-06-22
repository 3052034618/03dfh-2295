import { useState } from 'react';
import { Clock, CheckCircle2, XCircle, User, Calendar, Plus } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { formatDate } from '@/utils/formatters';
import { APPROVAL_STATUS_LABEL, type ApprovalStatus } from '@/types';
import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<ApprovalStatus, string> = {
  pending: 'bg-paper-200 text-paper-600 border-paper-300',
  approved: 'bg-green-50 text-green-700 border-green-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

const STATUS_ICONS = {
  pending: Clock,
  approved: CheckCircle2,
  rejected: XCircle,
};

export default function ApprovalHistory() {
  const { selectedCaseId, approvalMap, updateApprovalStatus, addApproval } = useCaseStore();
  const records = (selectedCaseId && approvalMap[selectedCaseId]) || [];

  const [showRejectInput, setShowRejectInput] = useState<Record<string, boolean>>({});
  const [rejectOpinion, setRejectOpinion] = useState<Record<string, string>>({});

  const handleApprove = (approvalId: string) => {
    if (!selectedCaseId) return;
    updateApprovalStatus(selectedCaseId, approvalId, 'approved');
  };

  const handleReject = (approvalId: string) => {
    const opinion = rejectOpinion[approvalId]?.trim();
    if (!selectedCaseId) return;
    updateApprovalStatus(selectedCaseId, approvalId, 'rejected', opinion || '驳回申请');
    setShowRejectInput({ ...showRejectInput, [approvalId]: false });
    setRejectOpinion({ ...rejectOpinion, [approvalId]: '' });
  };

  const handleSubmitApproval = () => {
    if (!selectedCaseId) return;
    addApproval(selectedCaseId, {
      stage: '法务审核',
      approverRole: '法务专员',
      approver: '待指派',
      opinion: '等待审批中...',
      status: 'pending',
    });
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
            <Clock className="w-6 h-6 text-paper-400" />
          </div>
          <div className="text-sm">暂无审批记录</div>
          <div className="text-xs text-paper-400 mt-1">点击下方按钮提交审批</div>
        </div>
      ) : (
        <div className="relative pl-6">
          <div className="absolute left-[7px] top-1 bottom-1 w-px bg-paper-300" />
          <div className="space-y-4">
            {records.map((record, idx) => {
              const StatusIcon = STATUS_ICONS[record.status];
              const isPending = record.status === 'pending';
              return (
                <div key={record.id} className="relative">
                  <div
                    className={cn(
                      'absolute -left-6 top-3.5 w-4 h-4 rounded-full border-2 flex items-center justify-center bg-white',
                      record.status === 'pending' && 'border-paper-400',
                      record.status === 'approved' && 'border-green-500',
                      record.status === 'rejected' && 'border-red-500'
                    )}
                  >
                    {record.status === 'approved' && <div className="w-2 h-2 rounded-full bg-green-500" />}
                    {record.status === 'rejected' && <div className="w-2 h-2 rounded-full bg-red-500" />}
                    {isPending && idx === records.length - 1 && (
                      <div className="w-2 h-2 rounded-full bg-paper-400 animate-pulse" />
                    )}
                  </div>

                  <div
                    className={cn(
                      'border rounded-md bg-white p-3 shadow-sm transition-colors',
                      isPending ? 'border-paper-300' : 'border-paper-200'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-brand-50 text-brand-700 text-xs font-medium rounded border border-brand-200">
                          {record.stage}
                        </span>
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded border',
                            STATUS_STYLES[record.status]
                          )}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {APPROVAL_STATUS_LABEL[record.status]}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-paper-500 shrink-0">
                        <Calendar className="w-3 h-3" />
                        <span>{isPending ? '待审批' : formatDate(record.approvedAt || '')}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mb-2 text-xs">
                      <div className="flex items-center gap-1 text-paper-600">
                        <User className="w-3 h-3" />
                        <span className="font-medium">{record.approver}</span>
                      </div>
                      <span className="text-paper-400">|</span>
                      <span className="text-paper-500">{record.approverRole}</span>
                    </div>

                    <div className="text-xs text-brand-900/80 leading-relaxed bg-paper-50 rounded px-2.5 py-2 border border-paper-200">
                      {record.opinion}
                    </div>

                    {isPending && (
                      <div className="mt-3 pt-3 border-t border-paper-200">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleApprove(record.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            通过
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowRejectInput({ ...showRejectInput, [record.id]: !showRejectInput[record.id] });
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            驳回
                          </button>
                        </div>
                        {showRejectInput[record.id] && (
                          <div className="mt-2 space-y-2">
                            <textarea
                              value={rejectOpinion[record.id] || ''}
                              onChange={(e) =>
                                setRejectOpinion({ ...rejectOpinion, [record.id]: e.target.value })
                              }
                              placeholder="请输入驳回理由..."
                              rows={2}
                              className="w-full px-2.5 py-1.5 border border-red-200 rounded text-sm bg-red-50/50 resize-none focus:outline-none focus:ring-2 focus:ring-red-400/50 focus:border-red-400"
                            />
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => handleReject(record.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white text-xs font-medium rounded transition-colors"
                              >
                                确认驳回
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-paper-200">
        <button
          type="button"
          onClick={handleSubmitApproval}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
          提交审批
        </button>
      </div>
    </div>
  );
}
