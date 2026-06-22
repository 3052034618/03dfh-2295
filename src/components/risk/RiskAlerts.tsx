import { Activity, Shield, FileWarning } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import {
  shouldRecommendMedicalReview,
  shouldRecommendInsuranceReport,
  shouldRecommendRegulatorComm,
} from '@/utils/riskCalculator';
import { calculateRiskScore } from '@/utils/riskCalculator';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import type { RiskTag } from '@/types';

interface AlertCardConfig {
  key: 'medical' | 'insurance' | 'regulator';
  icon: LucideIcon;
  title: string;
  description: string;
  iconBg: string;
  iconColor: string;
  recommend: (tags: RiskTag[], score: number, claimAmount?: number) => boolean;
}

const ALERT_CARDS: AlertCardConfig[] = [
  {
    key: 'medical',
    icon: Activity,
    title: '医疗鉴定',
    description: '建议委托第三方医疗鉴定机构出具专业鉴定意见，明确医疗损害责任比例。',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    recommend: (tags, score) => shouldRecommendMedicalReview(tags, score),
  },
  {
    key: 'insurance',
    icon: Shield,
    title: '保险报案',
    description: '建议向机构投保的医疗责任险或职业责任险保险公司进行报案登记。',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    recommend: (tags, score, claimAmount) => shouldRecommendInsuranceReport(score, claimAmount),
  },
  {
    key: 'regulator',
    icon: FileWarning,
    title: '监管沟通',
    description: '建议提前与属地卫健委、市场监管等部门沟通备案，防范舆情及行政处罚风险。',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    recommend: (tags, score) => shouldRecommendRegulatorComm(tags, score),
  },
];

export default function RiskAlerts() {
  const { selectedCaseId, riskMap, cases, setRiskFlags } = useCaseStore();
  const riskAssessment = riskMap[selectedCaseId || ''];
  const selectedCase = cases.find((c) => c.id === selectedCaseId);

  if (!riskAssessment || !selectedCase) return null;

  const { riskTags, needMedicalReview, needInsuranceReport, needRegulatorComm } = riskAssessment;
  const currentScore = calculateRiskScore(riskTags);

  const flagMap = {
    medical: needMedicalReview,
    insurance: needInsuranceReport,
    regulator: needRegulatorComm,
  };

  const handleToggle = (key: 'medical' | 'insurance' | 'regulator', value: boolean) => {
    if (!selectedCaseId) return;
    setRiskFlags(selectedCaseId, { [key]: value });
  };

  return (
    <div className="grid grid-cols-1 gap-2">
      {ALERT_CARDS.map((card) => {
        const { icon: Icon, title, description, iconBg, iconColor, recommend } = card;
        const checked = flagMap[card.key];
        const shouldRecommend = recommend(riskTags, currentScore, selectedCase.claimAmount);

        return (
          <div
            key={card.key}
            className={cn(
              'border rounded bg-white p-2.5 transition-colors',
              checked ? 'border-brand-400 bg-brand-50/40' : 'border-paper-300'
            )}
          >
            <div className="flex items-start gap-2">
              <div className={cn('w-8 h-8 rounded flex items-center justify-center shrink-0', iconBg)}>
                <Icon className={cn('w-4 h-4', iconColor)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[13px] font-medium text-brand-900">{title}</div>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => handleToggle(card.key, e.target.checked)}
                      className="w-4 h-4 rounded border-paper-300 text-brand-700 focus:ring-brand-500 cursor-pointer"
                    />
                    <span className="text-[12px] text-brand-700 font-medium">
                      {checked ? '已启动' : '未启动'}
                    </span>
                  </label>
                </div>
                <div className="text-[12px] text-paper-600 mt-1 leading-relaxed">{description}</div>
                {shouldRecommend && (
                  <div className="mt-2 px-2 py-1.5 rounded bg-blue-50 border border-blue-200 text-[11px] text-blue-700 flex items-center gap-1">
                    <span className="font-semibold">系统建议</span>
                    <span>：建议启动本项流程，降低潜在风险</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
