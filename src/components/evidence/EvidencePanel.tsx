import { useState } from 'react';
import { Briefcase, FileText, Image, Upload } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { formatFileSize, formatDate } from '@/utils/formatters';
import { EvidenceCategory, EVIDENCE_CATEGORY_LABEL } from '@/types';
import { cn } from '@/lib/utils';
import PanelFrame from '../workbench/PanelFrame';
import CustomerInfoCard from './CustomerInfoCard';

const TAB_KEYS: EvidenceCategory[] = ['medical_record', 'imaging', 'consent', 'followup', 'communication'];

function EvidenceCard({
  item,
}: {
  item: ReturnType<typeof useCaseStore.getState>['evidenceMap'][string][number];
}) {
  const isImage = item.fileType === 'image';
  const Icon = isImage ? Image : FileText;

  return (
    <div className="border border-paper-300 rounded bg-white p-2.5 hover:border-brand-400 hover:shadow-panel-hover transition-all duration-150">
      <div className="flex items-start gap-2">
        <div
          className={cn(
            'w-9 h-9 rounded flex items-center justify-center shrink-0',
            isImage ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'
          )}
        >
          <Icon className="w-4.5 h-4.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-medium text-brand-900 truncate" title={item.fileName}>
            {item.fileName}
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-paper-500">
            <span className="font-mono-num">{formatFileSize(item.fileSize)}</span>
            <span>·</span>
            <span>{formatDate(item.uploadedAt)}</span>
          </div>
          <div className="text-[11px] text-paper-500 mt-0.5">
            上传人：<span className="text-brand-700">{item.uploader}</span>
          </div>
          {item.remark && (
            <div className="text-[11px] text-brand-700 mt-1 p-1.5 bg-paper-50 rounded border border-paper-200 leading-relaxed">
              {item.remark}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ category }: { category: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-paper-300 rounded mx-2">
      <div className="w-12 h-12 rounded-full bg-paper-100 flex items-center justify-center mb-2">
        <Upload className="w-5 h-5 text-paper-400" />
      </div>
      <div className="text-[13px] text-paper-500 mb-2">暂无{EVIDENCE_CATEGORY_LABEL[category as EvidenceCategory]}文件</div>
      <button className="btn-ghost text-[12px]">
        <Upload className="w-3.5 h-3.5" />
        上传文件
      </button>
    </div>
  );
}

export default function EvidencePanel() {
  const [activeTab, setActiveTab] = useState<EvidenceCategory>('medical_record');
  const { evidenceMap, selectedCaseId } = useCaseStore();

  const allEvidence = evidenceMap[selectedCaseId || ''] || [];
  const filteredEvidence = allEvidence.filter((e) => e.category === activeTab);
  const countMap = TAB_KEYS.reduce(
    (acc, k) => {
      acc[k] = allEvidence.filter((e) => e.category === k).length;
      return acc;
    },
    {} as Record<EvidenceCategory, number>
  );

  const badge = (
    <span className="badge bg-brand-100 text-brand-700">{allEvidence.length} 份</span>
  );

  return (
    <PanelFrame
      icon={Briefcase}
      title="证据包"
      panelKey="evidence"
      badge={badge}
      defaultHeight="520px"
    >
      <div className="flex flex-col gap-3 p-3 flex-1 min-h-0">
        <CustomerInfoCard />

        <div className="flex flex-col border border-paper-300 rounded bg-white overflow-hidden flex-1 min-h-0">
          <div className="flex border-b border-paper-300 bg-paper-50 px-1">
            {TAB_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={cn(
                  'flex items-center gap-1 px-3 py-2 text-[13px] border-b-2 -mb-px transition-colors',
                  activeTab === key
                    ? 'text-brand-700 border-brand-600 font-medium bg-white'
                    : 'text-paper-500 border-transparent hover:text-brand-700'
                )}
              >
                {EVIDENCE_CATEGORY_LABEL[key]}
                <span
                  className={cn(
                    'text-[10px] px-1.5 py-0.5 rounded-full',
                    activeTab === key ? 'bg-brand-100 text-brand-700' : 'bg-paper-200 text-paper-500'
                  )}
                >
                  {countMap[key]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex-1 min-h-0 overflow-auto p-2">
            {filteredEvidence.length === 0 ? (
              <EmptyState category={activeTab} />
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {filteredEvidence.map((item) => (
                  <EvidenceCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PanelFrame>
  );
}
