import { useCaseStore } from '@/store/useCaseStore';
import { RiskTag, RISK_TAG_LABEL } from '@/types';
import { cn } from '@/lib/utils';

const ALL_RISK_TAGS: RiskTag[] = [
  'medical_injury',
  'false_publicity',
  'postop_complication',
  'price_fraud',
  'poor_service',
  'privacy_leak',
  'informed_consent_missing',
  'doctor_qualification',
  'product_authenticity',
];

export default function RiskTagSelector() {
  const { selectedCaseId, riskMap, toggleRiskTag } = useCaseStore();
  const riskAssessment = riskMap[selectedCaseId || ''];
  const selectedTags = riskAssessment?.riskTags || [];

  return (
    <div className="border border-paper-300 rounded bg-white p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="text-[13px] font-medium text-brand-800">风险点标签</div>
        <div className="text-[11px] text-paper-500">已选 {selectedTags.length} / {ALL_RISK_TAGS.length}</div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ALL_RISK_TAGS.map((tag) => {
          const selected = selectedTags.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              onClick={() => selectedCaseId && toggleRiskTag(selectedCaseId, tag)}
              className={cn('tag-pill', selected ? 'tag-pill-active' : 'tag-pill-inactive')}
            >
              {RISK_TAG_LABEL[tag]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
