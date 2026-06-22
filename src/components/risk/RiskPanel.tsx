import { AlertTriangle } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { calculateRiskScore } from '@/utils/riskCalculator';
import { RISK_LEVEL_LABEL, RiskLevel } from '@/types';
import { cn } from '@/lib/utils';
import PanelFrame from '../workbench/PanelFrame';
import RiskTagSelector from './RiskTagSelector';
import RiskAlerts from './RiskAlerts';

const LEVEL_BADGE_CLASS: Record<RiskLevel, string> = {
  critical: 'badge-critical',
  high: 'badge-high',
  medium: 'badge-medium',
  low: 'badge-low',
};

const LEVEL_TEXT_CLASS: Record<RiskLevel, string> = {
  critical: 'text-risk-critical',
  high: 'text-risk-high',
  medium: 'text-risk-medium',
  low: 'text-risk-low',
};

const SEGMENT_THRESHOLDS = [
  { end: 30, color: '#059669', label: '低' },
  { end: 55, color: '#D97706', label: '中' },
  { end: 75, color: '#DC2626', label: '高' },
  { end: 100, color: '#8B0000', label: '极高' },
];

function RiskScoreGauge({ score }: { score: number }) {
  const percentage = Math.min(100, Math.max(0, score));
  const currentLevel =
    percentage >= 75 ? 'critical' : percentage >= 55 ? 'high' : percentage >= 30 ? 'medium' : 'low';
  const currentColor = SEGMENT_THRESHOLDS.find((s) => percentage <= s.end)?.color || SEGMENT_THRESHOLDS[3].color;

  const radius = 58;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - percentage / 100);

  return (
    <div className="flex items-center gap-4 p-3 border border-paper-300 rounded bg-white">
      <div className="relative shrink-0" style={{ width: 140, height: 90 }}>
        <svg width="140" height="90" viewBox="0 0 140 90">
          <g transform="translate(70, 80)">
            {SEGMENT_THRESHOLDS.map((seg, idx) => {
              const start = idx === 0 ? 0 : SEGMENT_THRESHOLDS[idx - 1].end;
              const segPct = (seg.end - start) / 100;
              const segDash = circumference * segPct;
              const segOffset = circumference * (1 - seg.end / 100);
              return (
                <circle
                  key={idx}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={10}
                  strokeDasharray={`${segDash} ${circumference}`}
                  strokeDashoffset={segOffset}
                  strokeLinecap="butt"
                  opacity={0.2}
                />
              );
            })}
            <circle
              r={radius}
              fill="none"
              stroke={currentColor}
              strokeWidth={10}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
            />
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <div className={cn('text-3xl font-bold font-mono-num', LEVEL_TEXT_CLASS[currentLevel as RiskLevel])}>
            {percentage}
          </div>
          <div className="text-[10px] text-paper-500">风险评分 / 100</div>
        </div>
      </div>

      <div className="flex-1 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="label-colon w-16 shrink-0">风险等级</span>
          <span className={cn('badge', LEVEL_BADGE_CLASS[currentLevel as RiskLevel])}>
            {RISK_LEVEL_LABEL[currentLevel as RiskLevel]}
          </span>
        </div>
        <div className="flex h-2 rounded-full overflow-hidden bg-paper-200">
          {SEGMENT_THRESHOLDS.map((seg, idx) => {
            const start = idx === 0 ? 0 : SEGMENT_THRESHOLDS[idx - 1].end;
            const width = ((seg.end - start) / 100) * 100;
            return (
              <div
                key={idx}
                className="h-full relative"
                style={{ width: `${width}%`, backgroundColor: seg.color, opacity: 0.3 }}
              >
                {percentage > start && percentage <= seg.end && (
                  <div
                    className="absolute top-0 left-0 h-full"
                    style={{
                      width: `${((percentage - start) / (seg.end - start)) * 100}%`,
                      backgroundColor: seg.color,
                      opacity: 1,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[10px] text-paper-500">
          {SEGMENT_THRESHOLDS.map((seg) => (
            <span key={seg.label} style={{ color: seg.color }} className="font-medium">
              {seg.label}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-1 mt-1">
          {SEGMENT_THRESHOLDS.map((seg, idx) => (
            <div key={seg.label} className="text-center">
              <div className="text-[9px] text-paper-500">
                {idx === 0 ? '0' : SEGMENT_THRESHOLDS[idx - 1].end}-{seg.end}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function RiskPanel() {
  const { selectedCaseId, riskMap, cases, setRiskBasis } = useCaseStore();

  const riskAssessment = riskMap[selectedCaseId || ''];
  const selectedCase = cases.find((c) => c.id === selectedCaseId);

  if (!selectedCase) return null;

  const riskTags = riskAssessment?.riskTags || [];
  const currentScore = calculateRiskScore(riskTags);
  const currentLevel =
    currentScore >= 75 ? 'critical' : currentScore >= 55 ? 'high' : currentScore >= 30 ? 'medium' : 'low';

  const handleBasisChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (selectedCaseId) {
      setRiskBasis(selectedCaseId, e.target.value);
    }
  };

  const badge = (
    <span className={cn('badge', LEVEL_BADGE_CLASS[currentLevel as RiskLevel])}>
      {RISK_LEVEL_LABEL[currentLevel as RiskLevel]}
    </span>
  );

  return (
    <PanelFrame
      icon={AlertTriangle}
      title="风险评估"
      panelKey="risk"
      badge={badge}
      defaultHeight="620px"
    >
      <div className="flex flex-col gap-3 p-3 flex-1 min-h-0">
        <RiskScoreGauge score={currentScore} />

        <RiskTagSelector />

        <div className="border border-paper-300 rounded bg-white p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[13px] font-medium text-brand-800">评估依据</div>
            <div className="text-[11px] text-paper-500">
              {riskAssessment?.assessor
                ? `${riskAssessment.assessor} · ${riskAssessment.assessedAt}`
                : '待评估'}
            </div>
          </div>
          <textarea
            value={riskAssessment?.assessmentBasis || ''}
            onChange={handleBasisChange}
            placeholder="请输入风险评估依据和分析说明..."
            rows={4}
            className="form-textarea"
          />
        </div>

        <div>
          <div className="text-[13px] font-medium text-brand-800 mb-2">风险处置建议</div>
          <RiskAlerts />
        </div>
      </div>
    </PanelFrame>
  );
}
