import { create } from 'zustand';
import type {
  CaseRecord,
  EvidenceItem,
  NegotiationRound,
  RiskAssessment,
  ApprovalRecord,
  ClosureArchive,
  RiskLevel,
  CaseStatus,
  RiskTag,
  Proposer,
  ApprovalStatus,
} from '@/types';
import {
  MOCK_CASES,
  MOCK_EVIDENCE,
  MOCK_NEGOTIATIONS,
  MOCK_RISK_ASSESSMENTS,
  MOCK_APPROVALS,
  MOCK_ARCHIVES,
} from '@/data/mockCases';
import { calculateRiskScore, scoreToLevel } from '@/utils/riskCalculator';
import { generateCaseId } from '@/utils/formatters';

const STORAGE_KEY = 'medlegal_casestore_v1';

interface FilterState {
  riskLevels: RiskLevel[];
  statuses: CaseStatus[];
  storeName: string;
  keyword: string;
  showClosed?: boolean;
}

interface PersistedShape {
  cases: CaseRecord[];
  evidenceMap: Record<string, EvidenceItem[]>;
  negotiationMap: Record<string, NegotiationRound[]>;
  riskMap: Record<string, RiskAssessment>;
  approvalMap: Record<string, ApprovalRecord[]>;
  archiveMap: Record<string, ClosureArchive>;
  selectedCaseId: string | null;
  filters: FilterState;
}

function loadFromStorage(): Partial<PersistedShape> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && Array.isArray(parsed.cases)) return parsed as Partial<PersistedShape>;
    return null;
  } catch { return null; }
}

function persistState(s: PersistedShape) {
  try {
    const toSave = {
      cases: s.cases, evidenceMap: s.evidenceMap, negotiationMap: s.negotiationMap,
      riskMap: s.riskMap, approvalMap: s.approvalMap, archiveMap: s.archiveMap,
      selectedCaseId: s.selectedCaseId, filters: s.filters,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {}
}

interface CaseState {
  cases: CaseRecord[];
  evidenceMap: Record<string, EvidenceItem[]>;
  negotiationMap: Record<string, NegotiationRound[]>;
  riskMap: Record<string, RiskAssessment>;
  approvalMap: Record<string, ApprovalRecord[]>;
  archiveMap: Record<string, ClosureArchive>;
  selectedCaseId: string | null;
  filters: FilterState;

  setSelectedCase: (id: string | null) => void;
  setFilterRisk: (levels: RiskLevel[]) => void;
  setFilterStatus: (statuses: CaseStatus[]) => void;
  setFilterStore: (store: string) => void;
  setFilterKeyword: (kw: string) => void;
  resetFilters: () => void;

  getFilteredCases: () => CaseRecord[];
  getCaseStats: () => { pending: number; negotiating: number; approving: number; closed: number; critical: number };

  addNegotiationRound: (caseId: string, round: Omit<NegotiationRound, 'id' | 'caseId'>) => void;
  setBottomLineAmount: (caseId: string, amount: number) => void;
  toggleRiskTag: (caseId: string, tag: RiskTag) => void;
  setRiskFlags: (
    caseId: string,
    flags: { medical?: boolean; insurance?: boolean; regulator?: boolean }
  ) => void;
  setRiskBasis: (caseId: string, basis: string) => void;

  addApproval: (caseId: string, approval: Omit<ApprovalRecord, 'id' | 'caseId'>) => void;
  updateApprovalStatus: (caseId: string, approvalId: string, status: ApprovalStatus, opinion?: string) => void;

  updateArchiveStep: (
    caseId: string,
    step: 'settlement' | 'payment' | 'nda',
    done: boolean
  ) => void;
  setFinalAmount: (caseId: string, amount: number) => void;
  setArchiveSummary: (caseId: string, summary: string, lessons: string[], tags: string[]) => void;
  closeCase: (caseId: string) => void;

  addEvidence: (caseId: string, evidence: Omit<EvidenceItem, 'id' | 'caseId'>) => void;
  updateCaseCustomer: (
    caseId: string,
    patch: Partial<Pick<CaseRecord, 'storeName' | 'doctorName' | 'paymentRecord'>>
  ) => void;

  addCase: (c: Omit<CaseRecord, 'id'|'createdAt'|'updatedAt'|'riskScore'|'riskLevel'|'status'|'totalAmount'|'handler'> & Partial<Pick<CaseRecord,'status'|'totalAmount'|'handler'>>) => string;
  updateCase: (id: string, patch: Partial<CaseRecord> & { customer?: Partial<CaseRecord['customer']>; services?: CaseRecord['services'] }) => void;
  removeEvidence: (caseId: string, evidenceId: string) => void;
  updateEvidenceRemark: (caseId: string, evidenceId: string, remark: string) => void;
  resetToDemo: () => void;
  exportArchiveData: () => string;
  getClosedCasesCount: () => number;
}

export const useCaseStore = create<CaseState>((set, get) => {
  const initial = loadFromStorage();
  const defaultStatuses: CaseStatus[] = ['pending','negotiating','approving','escalated'];
  return {
  cases: initial?.cases ?? MOCK_CASES,
  evidenceMap: initial?.evidenceMap ?? MOCK_EVIDENCE,
  negotiationMap: initial?.negotiationMap ?? MOCK_NEGOTIATIONS,
  riskMap: initial?.riskMap ?? MOCK_RISK_ASSESSMENTS,
  approvalMap: initial?.approvalMap ?? MOCK_APPROVALS,
  archiveMap: initial?.archiveMap ?? MOCK_ARCHIVES,
  selectedCaseId: initial?.selectedCaseId ?? ((initial?.cases?.[0]?.id) || (MOCK_CASES[0]?.id ?? null)),
  filters: initial?.filters ?? { riskLevels: [], statuses: defaultStatuses, storeName: '', keyword: '' },

  setSelectedCase: (id) => set({ selectedCaseId: id }),

  setFilterRisk: (levels) =>
    set((s) => ({ filters: { ...s.filters, riskLevels: levels } })),
  setFilterStatus: (statuses) =>
    set((s) => ({ filters: { ...s.filters, statuses } })),
  setFilterStore: (storeName) =>
    set((s) => ({ filters: { ...s.filters, storeName } })),
  setFilterKeyword: (keyword) =>
    set((s) => ({ filters: { ...s.filters, keyword } })),
  resetFilters: () =>
    set({ filters: { riskLevels: [], statuses: defaultStatuses, storeName: '', keyword: '' } }),

  getFilteredCases: () => {
    const { cases, filters } = get();
    return cases.filter((c) => {
      if (filters.riskLevels.length && !filters.riskLevels.includes(c.riskLevel)) return false;
      if (filters.statuses.length && !filters.statuses.includes(c.status)) return false;
      if (filters.storeName && !c.storeName.includes(filters.storeName)) return false;
      if (filters.keyword) {
        const k = filters.keyword.toLowerCase();
        const hay = `${c.id} ${c.customer.name} ${c.storeName} ${c.doctorName}`.toLowerCase();
        if (!hay.includes(k)) return false;
      }
      return true;
    });
  },

  getCaseStats: () => {
    const { cases } = get();
    return {
      pending: cases.filter((c) => c.status === 'pending').length,
      negotiating: cases.filter((c) => c.status === 'negotiating').length,
      approving: cases.filter((c) => c.status === 'approving').length,
      closed: cases.filter((c) => c.status === 'closed').length,
      critical: cases.filter((c) => c.riskLevel === 'critical' || c.riskLevel === 'high').length,
    };
  },

  addNegotiationRound: (caseId, round) =>
    set((s) => {
      const existing = s.negotiationMap[caseId] || [];
      const maxRound = existing.reduce((m, r) => Math.max(m, r.round), 0);
      const currentRound = round.round > 0 ? round.round : maxRound + 1;
      const newRound: NegotiationRound = {
        ...round,
        id: `N_${Date.now()}`,
        caseId,
        round: currentRound,
      };
      return {
        negotiationMap: { ...s.negotiationMap, [caseId]: [...existing, newRound] },
      };
    }),

  setBottomLineAmount: (caseId, amount) =>
    set((s) => ({
      cases: s.cases.map((c) => (c.id === caseId ? { ...c, bottomLineAmount: amount } : c)),
    })),

  toggleRiskTag: (caseId, tag) =>
    set((s) => {
      const current = s.riskMap[caseId] ?? {
        id: `R_${caseId}`,
        caseId,
        riskTags: [],
        needMedicalReview: false,
        needInsuranceReport: false,
        needRegulatorComm: false,
        assessmentBasis: '',
        assessor: '当前用户',
        assessedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      const has = current.riskTags.includes(tag);
      const newTags = has ? current.riskTags.filter((t) => t !== tag) : [...current.riskTags, tag];
      const score = calculateRiskScore(newTags);
      const level = scoreToLevel(score);
      return {
        riskMap: {
          ...s.riskMap,
          [caseId]: { ...current, riskTags: newTags },
        },
        cases: s.cases.map((c) =>
          c.id === caseId ? { ...c, riskTags_computed: undefined, riskScore: score, riskLevel: level } as CaseRecord : c
        ),
      };
    }),

  setRiskFlags: (caseId, flags) =>
    set((s) => {
      const current = s.riskMap[caseId];
      if (!current) return {};
      return {
        riskMap: {
          ...s.riskMap,
          [caseId]: {
            ...current,
            needMedicalReview: flags.medical ?? current.needMedicalReview,
            needInsuranceReport: flags.insurance ?? current.needInsuranceReport,
            needRegulatorComm: flags.regulator ?? current.needRegulatorComm,
          },
        },
      };
    }),

  setRiskBasis: (caseId, basis) =>
    set((s) => {
      const current = s.riskMap[caseId];
      if (!current) return {};
      return {
        riskMap: {
          ...s.riskMap,
          [caseId]: { ...current, assessmentBasis: basis },
        },
      };
    }),

  addApproval: (caseId, approval) =>
    set((s) => {
      const existing = s.approvalMap[caseId] || [];
      return {
        approvalMap: {
          ...s.approvalMap,
          [caseId]: [...existing, { ...approval, id: `A_${Date.now()}`, caseId }],
        },
      };
    }),

  updateApprovalStatus: (caseId, approvalId, status, opinion) =>
    set((s) => {
      const existing = s.approvalMap[caseId] || [];
      return {
        approvalMap: {
          ...s.approvalMap,
          [caseId]: existing.map((a) =>
            a.id === approvalId
              ? {
                  ...a,
                  status,
                  opinion: opinion ?? a.opinion,
                  approvedAt: status !== 'pending' ? new Date().toISOString().slice(0, 16).replace('T', ' ') : a.approvedAt,
                }
              : a
          ),
        },
      };
    }),

  updateArchiveStep: (caseId, step, done) =>
    set((s) => {
      const existing = s.archiveMap[caseId] ?? {
        id: `AR_${caseId}`,
        caseId,
        settlementSigned: false,
        paymentProof: false,
        ndaConfirmed: false,
        finalAmount: 0,
        caseSummary: '',
        lessons: [],
        tags: [],
        closedAt: '',
      };
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const patch: Partial<ClosureArchive> = {};
      if (step === 'settlement') {
        patch.settlementSigned = done;
        patch.settlementSignedAt = done ? now : undefined;
      } else if (step === 'payment') {
        patch.paymentProof = done;
        patch.paymentProofAt = done ? now : undefined;
      } else {
        patch.ndaConfirmed = done;
        patch.ndaConfirmedAt = done ? now : undefined;
      }
      return {
        archiveMap: {
          ...s.archiveMap,
          [caseId]: { ...existing, ...patch },
        },
      };
    }),

  setFinalAmount: (caseId, amount) =>
    set((s) => {
      const existing = s.archiveMap[caseId];
      if (!existing) return {};
      return {
        archiveMap: { ...s.archiveMap, [caseId]: { ...existing, finalAmount: amount } },
      };
    }),

  setArchiveSummary: (caseId, summary, lessons, tags) =>
    set((s) => {
      const existing = s.archiveMap[caseId];
      if (!existing) return {};
      return {
        archiveMap: { ...s.archiveMap, [caseId]: { ...existing, caseSummary: summary, lessons, tags } },
      };
    }),

  closeCase: (caseId) =>
    set((s) => {
      const archive = s.archiveMap[caseId];
      return {
        cases: s.cases.map((c) =>
          c.id === caseId
            ? { ...c, status: 'closed', updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') }
            : c
        ),
        archiveMap: archive
          ? { ...s.archiveMap, [caseId]: { ...archive, closedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') } }
          : s.archiveMap,
      };
    }),

  addEvidence: (caseId, evidence) =>
    set((s) => {
      const existing = s.evidenceMap[caseId] || [];
      return {
        evidenceMap: {
          ...s.evidenceMap,
          [caseId]: [...existing, { ...evidence, id: `E_${Date.now()}`, caseId }],
        },
      };
    }),

  removeEvidence: (caseId, evidenceId) =>
    set((s) => {
      const existing = s.evidenceMap[caseId] || [];
      return {
        evidenceMap: {
          ...s.evidenceMap,
          [caseId]: existing.filter((e) => e.id !== evidenceId),
        },
      };
    }),

  updateEvidenceRemark: (caseId, evidenceId, remark) =>
    set((s) => {
      const existing = s.evidenceMap[caseId] || [];
      return {
        evidenceMap: {
          ...s.evidenceMap,
          [caseId]: existing.map((e) =>
            e.id === evidenceId ? { ...e, remark } : e
          ),
        },
      };
    }),

  updateCaseCustomer: (caseId, patch) =>
    set((s) => ({
      cases: s.cases.map((c) => (c.id === caseId ? { ...c, ...patch } : c)),
    })),

  addCase: (c) => {
    const id = generateCaseId();
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const hasServices = c.services && c.services.length > 0;
    const totalAmount = hasServices ? c.services.reduce((sum, s) => sum + (s.amount || 0), 0) : 0;
    const input = c as CaseRecord;
    const newCase: CaseRecord = {
      ...c,
      id,
      status: c.status ?? 'pending',
      riskLevel: input.riskLevel ?? 'low',
      riskScore: input.riskScore ?? 10,
      handler: (input as any).handler ?? '当前用户',
      totalAmount,
      createdAt: now,
      updatedAt: now,
    };
    set((s) => ({
      cases: [newCase, ...s.cases],
      selectedCaseId: id,
    }));
    return id;
  },

  updateCase: (id, patch) =>
    set((s) => {
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
      return {
        cases: s.cases.map((c) => {
          if (c.id !== id) return c;
          const merged: CaseRecord = { ...c, ...patch, updatedAt: now };
          if (patch.customer) {
            merged.customer = { ...c.customer, ...patch.customer };
          }
          if (patch.services) {
            merged.services = patch.services;
            merged.totalAmount = patch.services.reduce((sum, srv) => sum + (srv.amount || 0), 0);
          }
          return merged;
        }),
      };
    }),

  exportArchiveData: () => {
    const { cases, archiveMap } = get();
    const closedCases = cases.filter((c) => c.status === 'closed');
    const closedCaseIds = new Set(closedCases.map((c) => c.id));
    const filteredArchiveMap: Record<string, ClosureArchive> = {};
    closedCaseIds.forEach((cid) => {
      if (archiveMap[cid]) filteredArchiveMap[cid] = archiveMap[cid];
    });
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      cases: closedCases,
      archiveMap: filteredArchiveMap,
    });
  },

  getClosedCasesCount: () => {
    const { cases } = get();
    return cases.filter((c) => c.status === 'closed').length;
  },

  resetToDemo: () => {
    localStorage.removeItem(STORAGE_KEY);
    set({
      cases: MOCK_CASES,
      evidenceMap: MOCK_EVIDENCE,
      negotiationMap: MOCK_NEGOTIATIONS,
      riskMap: MOCK_RISK_ASSESSMENTS,
      approvalMap: MOCK_APPROVALS,
      archiveMap: MOCK_ARCHIVES,
      selectedCaseId: MOCK_CASES[0]?.id ?? null,
      filters: { riskLevels: [], statuses: ['pending','negotiating','approving','escalated'], storeName: '', keyword: '' },
    });
  },
  };
});

useCaseStore.subscribe((s) => persistState(s));

type PanelKey = 'cases' | 'evidence' | 'negotiation' | 'risk' | 'approval' | 'archive';

interface PanelState {
  order: PanelKey[];
  collapsed: Record<PanelKey, boolean>;
  maximized: PanelKey | null;
  setOrder: (order: PanelKey[]) => void;
  toggleCollapse: (key: PanelKey) => void;
  toggleMaximize: (key: PanelKey) => void;
}

export const usePanelStore = create<PanelState>((set) => ({
  order: ['cases', 'evidence', 'risk', 'negotiation', 'approval', 'archive'],
  collapsed: {
    cases: false,
    evidence: false,
    negotiation: false,
    risk: false,
    approval: false,
    archive: false,
  },
  maximized: null,
  setOrder: (order) => set({ order }),
  toggleCollapse: (key) =>
    set((s) => ({ collapsed: { ...s.collapsed, [key]: !s.collapsed[key] } })),
  toggleMaximize: (key) =>
    set((s) => ({ maximized: s.maximized === key ? null : key })),
}));

export type { PanelKey, Proposer };
