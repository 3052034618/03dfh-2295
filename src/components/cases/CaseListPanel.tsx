import { useState, useMemo, useEffect } from 'react';
import PanelFrame from '@/components/workbench/PanelFrame';
import { FolderKanban, Plus, Edit3, X, Save, Trash2, ChevronDown } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { RISK_LEVEL_LABEL, CASE_STATUS_LABEL, type RiskLevel, type CaseStatus, type CaseRecord, type ServiceItem, type CustomerInfo } from '@/types';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { cn } from '@/lib/utils';

interface FormData {
  customer: CustomerInfo;
  storeName: string;
  doctorName: string;
  paymentRecord: string;
  services: ServiceItem[];
  claimAmount?: number;
  initialOpinionAmount?: number;
  customerClaimReason?: string;
  institutionOpinion?: string;
}

const emptyForm: FormData = {
  customer: { name: '', phone: '', idCard: '', gender: undefined, age: undefined },
  storeName: '',
  doctorName: '',
  paymentRecord: '',
  services: [{ name: '', amount: 0, date: new Date().toISOString().slice(0, 10) }],
  claimAmount: undefined,
  initialOpinionAmount: undefined,
  customerClaimReason: '',
  institutionOpinion: '',
};

export default function CaseListPanel() {
  const {
    cases,
    selectedCaseId,
    setSelectedCase,
    getFilteredCases,
    filters,
    setFilterRisk,
    setFilterStatus,
    setFilterKeyword,
    resetFilters,
    getCaseStats,
    addCase,
    updateCase,
  } = useCaseStore();
  const filtered = getFilteredCases();
  const stats = getCaseStats();

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [storeCustomOpen, setStoreCustomOpen] = useState(false);

  const selectedCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) ?? null,
    [cases, selectedCaseId]
  );

  const uniqueStores = useMemo(() => {
    const set = new Set<string>();
    cases.forEach((c) => c.storeName && set.add(c.storeName));
    return Array.from(set);
  }, [cases]);

  const totalServicesAmount = useMemo(
    () => form.services.reduce((sum, s) => sum + (Number(s.amount) || 0), 0),
    [form.services]
  );

  const includeClosed = filters.statuses.includes('closed');

  function toggleRiskLevel(lvl: RiskLevel) {
    const has = filters.riskLevels.includes(lvl);
    setFilterRisk(has ? filters.riskLevels.filter((l) => l !== lvl) : [...filters.riskLevels, lvl]);
  }

  function toggleStatus(st: CaseStatus) {
    const has = filters.statuses.includes(st);
    setFilterStatus(has ? filters.statuses.filter((s) => s !== st) : [...filters.statuses, st]);
  }

  function toggleIncludeClosed(checked: boolean) {
    if (checked) {
      if (!filters.statuses.includes('closed')) {
        setFilterStatus([...filters.statuses, 'closed']);
      }
    } else {
      setFilterStatus(filters.statuses.filter((s) => s !== 'closed'));
    }
  }

  function openAddModal() {
    setIsEditMode(false);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  }

  function openEditModal() {
    if (!selectedCase) return;
    setIsEditMode(true);
    setForm({
      customer: { ...selectedCase.customer },
      storeName: selectedCase.storeName,
      doctorName: selectedCase.doctorName,
      paymentRecord: selectedCase.paymentRecord || '',
      services: selectedCase.services.length
        ? selectedCase.services.map((s) => ({ ...s }))
        : [{ name: '', amount: 0, date: new Date().toISOString().slice(0, 10) }],
      claimAmount: selectedCase.claimAmount,
      initialOpinionAmount: selectedCase.initialOpinionAmount,
      customerClaimReason: selectedCase.customerClaimReason || '',
      institutionOpinion: selectedCase.institutionOpinion || '',
    });
    setErrors({});
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setForm(emptyForm);
    setErrors({});
  }

  function updateFormField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateCustomerField<K extends keyof CustomerInfo>(key: K, value: CustomerInfo[K]) {
    setForm((prev) => ({ ...prev, customer: { ...prev.customer, [key]: value } }));
  }

  function updateServiceItem(idx: number, patch: Partial<ServiceItem>) {
    setForm((prev) => {
      const next = [...prev.services];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, services: next };
    });
  }

  function addServiceItem() {
    setForm((prev) => ({
      ...prev,
      services: [...prev.services, { name: '', amount: 0, date: new Date().toISOString().slice(0, 10) }],
    }));
  }

  function removeServiceItem(idx: number) {
    setForm((prev) => {
      if (prev.services.length <= 1) return prev;
      const next = prev.services.filter((_, i) => i !== idx);
      return { ...prev, services: next };
    });
  }

  function validateForm(): boolean {
    const err: Record<string, string> = {};
    if (!form.customer.name.trim()) err['customer.name'] = '请输入姓名';
    if (!form.customer.gender) err['customer.gender'] = '请选择性别';
    if (!form.customer.phone.trim()) err['customer.phone'] = '请输入手机号';
    if (!form.storeName.trim()) err['storeName'] = '请选择或输入门店';
    if (!form.doctorName.trim()) err['doctorName'] = '请输入主诊医生';
    form.services.forEach((s, i) => {
      if (!s.name.trim()) err[`services[${i}].name`] = '请输入项目名';
      if (!s.amount || s.amount <= 0) err[`services[${i}].amount`] = '请输入有效金额';
    });
    setErrors(err);
    return Object.keys(err).length === 0;
  }

  function handleSave() {
    if (!validateForm()) return;

    const baseData = {
      customer: form.customer,
      storeName: form.storeName.trim(),
      doctorName: form.doctorName.trim(),
      services: form.services.map((s) => ({
        name: s.name.trim(),
        amount: Number(s.amount) || 0,
        date: s.date,
      })),
      paymentRecord: form.paymentRecord.trim(),
      claimAmount: form.claimAmount,
      initialOpinionAmount: form.initialOpinionAmount,
      customerClaimReason: form.customerClaimReason?.trim() || undefined,
      institutionOpinion: form.institutionOpinion?.trim() || undefined,
    };

    if (isEditMode && selectedCaseId) {
      updateCase(selectedCaseId, baseData);
    } else {
      addCase(baseData);
    }
    closeModal();
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && modalOpen) closeModal();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  return (
    <PanelFrame icon={FolderKanban} title="案件列表" panelKey="cases">
      <div className="p-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-serif-title text-[15px] font-semibold text-brand-800">案件管理</span>
            <span className="badge bg-brand-700 text-white">{filtered.length}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" className="btn-primary" onClick={openAddModal}>
              <Plus className="h-3.5 w-3.5" />
              新增案件
            </button>
            <button
              type="button"
              className="btn-ghost border border-brand-200"
              onClick={openEditModal}
              disabled={!selectedCaseId}
            >
              <Edit3 className="h-3.5 w-3.5" />
              编辑当前案件
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <input
            type="text"
            placeholder="搜索编号/顾客/门店/医师..."
            className="form-input"
            value={filters.keyword}
            onChange={(e) => setFilterKeyword(e.target.value)}
          />
          {filters.keyword && (
            <div className="text-[11px] text-paper-500">
              匹配 {filtered.length} 件（共{cases.length}件）
            </div>
          )}
          <div className="flex flex-wrap gap-1">
            {(['critical', 'high', 'medium', 'low'] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => toggleRiskLevel(lvl)}
                className={cn(
                  'badge cursor-pointer transition-colors',
                  filters.riskLevels.includes(lvl)
                    ? `badge-${lvl}`
                    : 'bg-white border border-paper-300 text-paper-600 hover:border-brand-400'
                )}
              >
                {RISK_LEVEL_LABEL[lvl]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1">
              {(['pending', 'negotiating', 'approving', 'escalated'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => toggleStatus(st)}
                  className={cn(
                    'badge cursor-pointer transition-colors text-paper-600',
                    filters.statuses.includes(st)
                      ? 'bg-brand-700 text-white border border-brand-700'
                      : 'bg-white border border-paper-300 hover:border-brand-400'
                  )}
                >
                  {CASE_STATUS_LABEL[st]}
                </button>
              ))}
            </div>
            <div className="h-4 w-px bg-paper-300 mx-1" />
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[12px] text-paper-600">
              <input
                type="checkbox"
                checked={includeClosed}
                onChange={(e) => toggleIncludeClosed(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-paper-300 text-brand-700 focus:ring-brand-500"
              />
              包含已结案案件
            </label>
            <div className="ml-auto flex items-center gap-1">
              <span className="badge bg-paper-100 text-paper-600 border border-paper-200">
                当前 {filtered.length} 件
              </span>
              {(filters.riskLevels.length > 0 || filters.keyword || (filters.statuses.length > 0 && !filters.statuses.every(s => ['pending','negotiating','approving','escalated'].includes(s)))) && (
                <button onClick={resetFilters} className="badge bg-paper-200 text-paper-600 cursor-pointer hover:bg-paper-300">
                  清除筛选
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="text-[11px] text-paper-500">
          共 {filtered.length} / {cases.length} 件
        </div>

        <div className="space-y-2 overflow-auto pr-1">
          {filtered.map((c) => {
            const selected = c.id === selectedCaseId;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedCase(c.id)}
                className={cn(
                  'p-2.5 rounded border cursor-pointer transition-all duration-150',
                  selected
                    ? 'bg-brand-50 border-brand-400 shadow-sm'
                    : 'bg-white border-paper-300 hover:border-brand-300 hover:bg-paper-50'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-mono-num text-[13px] font-semibold text-brand-800">{c.id}</div>
                  <span className={`badge badge-${c.riskLevel}`}>{RISK_LEVEL_LABEL[c.riskLevel]}</span>
                </div>
                <div className="mt-1 text-[12px] font-medium text-brand-700">{c.customer.name}</div>
                <div className="mt-0.5 text-[11px] text-paper-500 truncate">{c.storeName} · {c.doctorName}</div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span className={cn(
                    'badge',
                    c.status === 'closed' ? 'bg-paper-200 text-paper-700'
                    : c.status === 'escalated' ? 'bg-risk-critical/15 text-risk-critical'
                    : 'bg-brand-700/15 text-brand-700'
                  )}>{CASE_STATUS_LABEL[c.status]}</span>
                  <span className="text-[10px] text-paper-400">{formatDate(c.createdAt, false)}</span>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-8 text-center text-paper-400 text-sm">暂无匹配案件</div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] bg-brand-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="panel-header">
              <div className="flex items-center gap-2">
                <FolderKanban className="h-4 w-4 text-brand-700 shrink-0" />
                <span className="panel-title">
                  {isEditMode ? '编辑案件' : '新增案件'}
                </span>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex h-7 w-7 items-center justify-center rounded text-paper-500 hover:text-brand-700 hover:bg-brand-50 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 overflow-auto space-y-5">
              <section className="space-y-3">
                <h3 className="text-[13px] font-semibold text-brand-800 border-l-2 border-brand-500 pl-2">
                  A. 顾客基础信息
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] text-paper-600 mb-1">
                      姓名 <span className="text-risk-high">*</span>
                    </label>
                    <input
                      type="text"
                      className={cn('form-input', errors['customer.name'] && 'border-risk-high focus:ring-risk-high/30')}
                      value={form.customer.name}
                      onChange={(e) => updateCustomerField('name', e.target.value)}
                      placeholder="请输入姓名"
                    />
                    {errors['customer.name'] && <p className="text-[11px] text-risk-high mt-1">{errors['customer.name']}</p>}
                  </div>
                  <div>
                    <label className="block text-[12px] text-paper-600 mb-1">
                      性别 <span className="text-risk-high">*</span>
                    </label>
                    <select
                      className={cn('form-input', errors['customer.gender'] && 'border-risk-high focus:ring-risk-high/30')}
                      value={form.customer.gender ?? ''}
                      onChange={(e) => updateCustomerField('gender', (e.target.value as 'male' | 'female') || undefined)}
                    >
                      <option value="">请选择</option>
                      <option value="male">男</option>
                      <option value="female">女</option>
                    </select>
                    {errors['customer.gender'] && <p className="text-[11px] text-risk-high mt-1">{errors['customer.gender']}</p>}
                  </div>
                  <div>
                    <label className="block text-[12px] text-paper-600 mb-1">年龄</label>
                    <input
                      type="number"
                      min="0"
                      max="150"
                      className="form-input"
                      value={form.customer.age ?? ''}
                      onChange={(e) => updateCustomerField('age', e.target.value ? Number(e.target.value) : undefined)}
                      placeholder="请输入年龄"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-paper-600 mb-1">
                      手机号 <span className="text-risk-high">*</span>
                    </label>
                    <input
                      type="text"
                      className={cn('form-input', errors['customer.phone'] && 'border-risk-high focus:ring-risk-high/30')}
                      value={form.customer.phone}
                      onChange={(e) => updateCustomerField('phone', e.target.value)}
                      placeholder="请输入手机号"
                    />
                    {errors['customer.phone'] && <p className="text-[11px] text-risk-high mt-1">{errors['customer.phone']}</p>}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[12px] text-paper-600 mb-1">身份证号</label>
                    <input
                      type="text"
                      className="form-input"
                      value={form.customer.idCard}
                      onChange={(e) => updateCustomerField('idCard', e.target.value)}
                      placeholder="请输入身份证号"
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-[13px] font-semibold text-brand-800 border-l-2 border-brand-500 pl-2">
                  B. 服务信息
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <label className="block text-[12px] text-paper-600 mb-1">
                      门店 <span className="text-risk-high">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        className={cn('form-input pr-8', errors['storeName'] && 'border-risk-high focus:ring-risk-high/30')}
                        value={form.storeName}
                        onChange={(e) => updateFormField('storeName', e.target.value)}
                        onFocus={() => setStoreCustomOpen(true)}
                        placeholder="请选择或输入门店"
                      />
                      <button
                        type="button"
                        onClick={() => setStoreCustomOpen((v) => !v)}
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 inline-flex items-center justify-center text-paper-500 hover:text-brand-700"
                      >
                        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', storeCustomOpen && 'rotate-180')} />
                      </button>
                    </div>
                    {storeCustomOpen && uniqueStores.length > 0 && (
                      <div className="absolute z-10 left-0 right-0 mt-1 bg-white border border-paper-300 rounded shadow-lg max-h-40 overflow-auto">
                        {uniqueStores.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              updateFormField('storeName', s);
                              setStoreCustomOpen(false);
                            }}
                            className={cn(
                              'w-full text-left px-2.5 py-1.5 text-[12px] hover:bg-brand-50 transition-colors',
                              form.storeName === s && 'bg-brand-50 text-brand-700 font-medium'
                            )}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                    {errors['storeName'] && <p className="text-[11px] text-risk-high mt-1">{errors['storeName']}</p>}
                  </div>
                  <div>
                    <label className="block text-[12px] text-paper-600 mb-1">
                      主诊医生 <span className="text-risk-high">*</span>
                    </label>
                    <input
                      type="text"
                      className={cn('form-input', errors['doctorName'] && 'border-risk-high focus:ring-risk-high/30')}
                      value={form.doctorName}
                      onChange={(e) => updateFormField('doctorName', e.target.value)}
                      placeholder="请输入主诊医生"
                    />
                    {errors['doctorName'] && <p className="text-[11px] text-risk-high mt-1">{errors['doctorName']}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] text-paper-600 mb-1">付款记录</label>
                  <textarea
                    className="form-textarea"
                    rows={2}
                    value={form.paymentRecord}
                    onChange={(e) => updateFormField('paymentRecord', e.target.value)}
                    placeholder="请输入付款记录说明"
                  />
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-[13px] font-semibold text-brand-800 border-l-2 border-brand-500 pl-2">
                  C. 消费项目
                </h3>
                <div className="border border-paper-300 rounded overflow-hidden">
                  <div className="grid grid-cols-[1fr_110px_130px_36px] bg-paper-50 text-[11px] text-paper-600 font-medium">
                    <div className="px-2 py-1.5 border-r border-paper-200">项目名 *</div>
                    <div className="px-2 py-1.5 border-r border-paper-200 text-right">金额 *</div>
                    <div className="px-2 py-1.5 border-r border-paper-200 text-center">日期</div>
                    <div className="py-1.5" />
                  </div>
                  {form.services.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-[1fr_110px_130px_36px] border-t border-paper-200 items-center"
                    >
                      <div className="px-1 py-1 border-r border-paper-100">
                        <input
                          type="text"
                          className={cn(
                            'form-input border-0 shadow-none',
                            errors[`services[${idx}].name`] && 'text-risk-high'
                          )}
                          value={item.name}
                          onChange={(e) => updateServiceItem(idx, { name: e.target.value })}
                          placeholder="项目名"
                        />
                      </div>
                      <div className="px-1 py-1 border-r border-paper-100">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          className={cn(
                            'form-input border-0 shadow-none text-right',
                            errors[`services[${idx}].amount`] && 'text-risk-high'
                          )}
                          value={item.amount || ''}
                          onChange={(e) => updateServiceItem(idx, { amount: e.target.value ? Number(e.target.value) : 0 })}
                          placeholder="0"
                        />
                      </div>
                      <div className="px-1 py-1 border-r border-paper-100">
                        <input
                          type="date"
                          className="form-input border-0 shadow-none text-[12px]"
                          value={item.date}
                          onChange={(e) => updateServiceItem(idx, { date: e.target.value })}
                        />
                      </div>
                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => removeServiceItem(idx)}
                          disabled={form.services.length <= 1}
                          className="h-7 w-7 inline-flex items-center justify-center rounded text-paper-400 hover:text-risk-high hover:bg-risk-high/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={addServiceItem}
                    className="inline-flex items-center gap-1 text-[12px] text-brand-700 hover:text-brand-800 font-medium"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    添加服务项目
                  </button>
                  <div className="text-[12px] text-paper-600">
                    合计：<span className="font-semibold text-brand-800">{formatCurrency(totalServicesAmount)}</span>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-[13px] font-semibold text-brand-800 border-l-2 border-brand-500 pl-2">
                  D. 诉前信息
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] text-paper-600 mb-1">顾客主张金额</label>
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-paper-500 text-[12px]">¥</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-input pl-5"
                        value={form.claimAmount ?? ''}
                        onChange={(e) => updateFormField('claimAmount', e.target.value ? Number(e.target.value) : undefined)}
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] text-paper-600 mb-1">机构初步意见金额</label>
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-paper-500 text-[12px]">¥</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-input pl-5"
                        value={form.initialOpinionAmount ?? ''}
                        onChange={(e) => updateFormField('initialOpinionAmount', e.target.value ? Number(e.target.value) : undefined)}
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] text-paper-600 mb-1">顾客主张理由</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={form.customerClaimReason}
                    onChange={(e) => updateFormField('customerClaimReason', e.target.value)}
                    placeholder="请描述顾客的主张理由"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-paper-600 mb-1">机构初步意见</label>
                  <textarea
                    className="form-textarea"
                    rows={3}
                    value={form.institutionOpinion}
                    onChange={(e) => updateFormField('institutionOpinion', e.target.value)}
                    placeholder="请描述机构的初步意见"
                  />
                </div>
              </section>
            </div>

            <div className="border-t border-paper-200 px-4 py-3 flex items-center justify-end gap-2 bg-paper-50/50 rounded-b-lg">
              <button type="button" className="btn-ghost" onClick={closeModal}>
                取消
              </button>
              <button type="button" className="btn-primary" onClick={handleSave}>
                <Save className="h-3.5 w-3.5" />
                保存案件
              </button>
            </div>
          </div>
        </div>
      )}
    </PanelFrame>
  );
}
