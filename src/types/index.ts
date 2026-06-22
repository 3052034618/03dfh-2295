export type RiskLevel = 'critical' | 'high' | 'medium' | 'low';
export type CaseStatus = 'pending' | 'negotiating' | 'approving' | 'closed' | 'escalated';
export type EvidenceCategory = 'medical_record' | 'imaging' | 'consent' | 'followup' | 'communication';
export type Proposer = 'customer' | 'institution';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface CustomerInfo {
  name: string;
  phone: string;
  idCard: string;
  gender?: 'male' | 'female';
  age?: number;
}

export interface ServiceItem {
  name: string;
  amount: number;
  date: string;
}

export interface CaseRecord {
  id: string;
  customer: CustomerInfo;
  storeName: string;
  doctorName: string;
  services: ServiceItem[];
  totalAmount: number;
  paymentRecord: string;
  status: CaseStatus;
  riskLevel: RiskLevel;
  riskScore: number;
  createdAt: string;
  updatedAt: string;
  handler: string;
  claimAmount?: number;
  initialOpinionAmount?: number;
  bottomLineAmount?: number;
  institutionOpinion?: string;
  customerClaimReason?: string;
}

export interface EvidenceItem {
  id: string;
  caseId: string;
  category: EvidenceCategory;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  uploader: string;
  remark?: string;
  thumbnailUrl?: string;
}

export interface NegotiationRound {
  id: string;
  caseId: string;
  round: number;
  proposer: Proposer;
  amount: number;
  reason: string;
  proposedAt: string;
  operator: string;
}

export type RiskTag =
  | 'medical_injury'
  | 'false_publicity'
  | 'postop_complication'
  | 'price_fraud'
  | 'poor_service'
  | 'privacy_leak'
  | 'informed_consent_missing'
  | 'doctor_qualification'
  | 'product_authenticity';

export interface RiskAssessment {
  id: string;
  caseId: string;
  riskTags: RiskTag[];
  needMedicalReview: boolean;
  needInsuranceReport: boolean;
  needRegulatorComm: boolean;
  assessmentBasis: string;
  assessor: string;
  assessedAt: string;
}

export interface ApprovalRecord {
  id: string;
  caseId: string;
  stage: string;
  approverRole: string;
  approver: string;
  opinion: string;
  status: ApprovalStatus;
  approvedAt?: string;
}

export interface ClosureArchive {
  id: string;
  caseId: string;
  settlementSigned: boolean;
  settlementSignedAt?: string;
  paymentProof: boolean;
  paymentProofAt?: string;
  ndaConfirmed: boolean;
  ndaConfirmedAt?: string;
  finalAmount: number;
  caseSummary: string;
  lessons: string[];
  tags: string[];
  closedAt: string;
  referableCases?: string[];
}

export const RISK_LEVEL_LABEL: Record<RiskLevel, string> = {
  critical: '极高风险',
  high: '高风险',
  medium: '中风险',
  low: '低风险',
};

export const CASE_STATUS_LABEL: Record<CaseStatus, string> = {
  pending: '待处理',
  negotiating: '协商中',
  approving: '待审批',
  closed: '已结案',
  escalated: '已升级',
};

export const EVIDENCE_CATEGORY_LABEL: Record<EvidenceCategory, string> = {
  medical_record: '病历资料',
  imaging: '影像资料',
  consent: '知情同意书',
  followup: '回访记录',
  communication: '沟通截图',
};

export const RISK_TAG_LABEL: Record<RiskTag, string> = {
  medical_injury: '医疗损害',
  false_publicity: '虚假宣传',
  postop_complication: '术后并发症',
  price_fraud: '价格欺诈',
  poor_service: '服务态度',
  privacy_leak: '隐私泄露',
  informed_consent_missing: '知情同意缺失',
  doctor_qualification: '医师资质',
  product_authenticity: '产品真伪',
};

export const PROPOSER_LABEL: Record<Proposer, string> = {
  customer: '顾客方',
  institution: '机构方',
};

export const APPROVAL_STATUS_LABEL: Record<ApprovalStatus, string> = {
  pending: '待审',
  approved: '通过',
  rejected: '驳回',
};
