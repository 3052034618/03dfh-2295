import type { RiskLevel, RiskTag } from '@/types';

const RISK_TAG_WEIGHT: Record<RiskTag, number> = {
  medical_injury: 30,
  false_publicity: 20,
  postop_complication: 18,
  price_fraud: 22,
  poor_service: 5,
  privacy_leak: 15,
  informed_consent_missing: 25,
  doctor_qualification: 28,
  product_authenticity: 24,
};

export function calculateRiskScore(tags: RiskTag[]): number {
  const base = tags.reduce((sum, tag) => sum + (RISK_TAG_WEIGHT[tag] || 0), 0);
  const countPenalty = Math.max(0, tags.length - 3) * 3;
  return Math.min(100, Math.round(base * 0.85 + countPenalty));
}

export function scoreToLevel(score: number): RiskLevel {
  if (score >= 75) return 'critical';
  if (score >= 55) return 'high';
  if (score >= 30) return 'medium';
  return 'low';
}

export function shouldRecommendMedicalReview(tags: RiskTag[], score: number): boolean {
  const redTags: RiskTag[] = ['medical_injury', 'postop_complication', 'doctor_qualification'];
  return redTags.some((t) => tags.includes(t)) || score >= 60;
}

export function shouldRecommendInsuranceReport(score: number, claimAmount?: number): boolean {
  return score >= 50 || (claimAmount ?? 0) >= 50000;
}

export function shouldRecommendRegulatorComm(tags: RiskTag[], score: number): boolean {
  const regulatorTags: RiskTag[] = ['false_publicity', 'price_fraud', 'privacy_leak', 'product_authenticity'];
  return regulatorTags.some((t) => tags.includes(t)) || score >= 70;
}
