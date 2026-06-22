import { useState } from 'react';
import PanelFrame from '@/components/workbench/PanelFrame';
import { Archive, Check, X, Plus, FileText, DollarSign, Shield, Search, XCircle } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { cn } from '@/lib/utils';
import type { CaseRecord, ClosureArchive } from '@/types';
import { RISK_LEVEL_LABEL } from '@/types';

interface StepConfig {
  key: 'settlement' | 'payment' | 'nda';
  title: string;
  icon: typeof FileText;
  checkedKey: keyof ClosureArchive;
  dateKey: keyof ClosureArchive;
}

const STEPS: StepConfig[] = [
  { key: 'settlement', title: '协议签署', icon: FileText, checkedKey: 'settlementSigned', dateKey: 'settlementSignedAt' },
  { key: 'payment', title: '款项到账', icon: DollarSign, checkedKey: 'paymentProof', dateKey: 'paymentProofAt' },
  { key: 'nda', title: '保密确认', icon: Shield, checkedKey: 'ndaConfirmed', dateKey: 'ndaConfirmedAt' },
];

function calcSimilarity(a: CaseRecord, b: CaseRecord): number {
  const aServices = a.services.map((s) => s.name);
  const bServices = b.services.map((s) => s.name);
  if (aServices.length === 0 || bServices.length === 0) return 0;
  let match = 0;
  for (const s of aServices) {
    for (const t of bServices) {
      if (s === t) match++;
      else {
        const shorter = Math.min(s.length, t.length);
        let common = 0;
        for (let i = 0; i < shorter; i++) if (s[i] === t[i]) common++;
        if (common / shorter >= 0.6) match++;
      }
    }
  }
  return match / Math.max(aServices.length, bServices.length);
}

export default function ArchivePanel() {
  const { selectedCaseId, cases, archiveMap, updateArchiveStep, setFinalAmount, setArchiveSummary, closeCase } = useCaseStore();
  const currentCase = cases.find((c) => c.id === selectedCaseId);
  const archive = selectedCaseId ? archiveMap[selectedCaseId] : null;

  const [finalAmountInput, setFinalAmountInput] = useState<string>(archive?.finalAmount ? String(archive.finalAmount) : '');
  const [summary, setSummary] = useState<string>(archive?.caseSummary ?? '');
  const [lessons, setLessons] = useState<string[]>(archive?.lessons ?? []);
  const [lessonInput, setLessonInput] = useState('');
  const [tags, setTags] = useState<string[]>(archive?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [detailCase, setDetailCase] = useState<{ case: CaseRecord; archive: ClosureArchive } | null>(null);

  const closedCases = cases.filter((c) => c.status === 'closed' && c.id !== selectedCaseId);
  const referableCases = closedCases
    .map((c) => ({
      case: c,
      archive: archiveMap[c.id],
      score: currentCase ? calcSimilarity(currentCase, c) : 0,
    }))
    .filter((x) => x.archive)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  function handleStepToggle(step: 'settlement' | 'payment' | 'nda', done: boolean) {
    if (!selectedCaseId) return;
    updateArchiveStep(selectedCaseId, step, done);
  }

  function handleConfirmAmount() {
    if (!selectedCaseId) return;
    const amt = Number(finalAmountInput);
    if (isNaN(amt) || amt < 0) return;
    setFinalAmount(selectedCaseId, amt);
  }

  function addLesson() {
    const v = lessonInput.trim();
    if (!v || lessons.includes(v)) return;
    setLessons([...lessons, v]);
    setLessonInput('');
  }

  function removeLesson(v: string) {
    setLessons(lessons.filter((l) => l !== v));
  }

  function addTag() {
    const v = tagInput.trim();
    if (!v || tags.includes(v)) return;
    setTags([...tags, v]);
    setTagInput('');
  }

  function removeTag(v: string) {
    setTags(tags.filter((t) => t !== v));
  }

  function handleSaveArchive() {
    if (!selectedCaseId) return;
    setArchiveSummary(selectedCaseId, summary, lessons, tags);
  }

  function handleCloseCase() {
    if (!selectedCaseId) return;
    if (!archive?.settlementSigned || !archive?.paymentProof || !archive?.ndaConfirmed) return;
    if (!archive?.finalAmount) return;
    closeCase(selectedCaseId);
  }

  const allStepsDone = archive && archive.settlementSigned && archive.paymentProof && archive.ndaConfirmed;
  const canClose = allStepsDone && archive && archive.finalAmount > 0 && summary.trim().length > 0;

  return (
    <PanelFrame icon={Archive} title="结案档案" panelKey="archive">
      <div className="p-3 space-y-4">
        {!selectedCaseId ? (
          <div className="py-10 text-center text-paper-400 text-sm">请先选择案件</div>
        ) : (
          <>
            {/* A. 赔付跟踪进度条 */}
            <div>
              <div className="text-[12px] font-semibold text-brand-700 mb-2 flex items-center gap-1">
                <span className="w-1 h-3 bg-brand-600 rounded-sm" />
                赔付跟踪进度
              </div>
              <div className="flex items-start mb-3">
                {STEPS.map((step, idx) => {
                  const done = archive ? Boolean(archive[step.checkedKey]) : false;
                  const nextDone = idx < STEPS.length - 1 && archive ? Boolean(archive[STEPS[idx + 1].checkedKey]) : false;
                  const Icon = step.icon;
                  const lineDone = done && nextDone;
                  return (
                    <div key={step.key} className="flex items-start">
                      <div className="flex flex-col items-center">
                        <label
                          className={cn(
                            'relative w-11 h-11 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all duration-200',
                            done
                              ? 'bg-risk-low border-risk-low text-white shadow-md'
                              : 'bg-white border-paper-300 text-paper-400 hover:border-brand-400 hover:text-brand-500'
                          )}
                        >
                          <input
                            type="checkbox"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            checked={done}
                            onChange={(e) => handleStepToggle(step.key, e.target.checked)}
                          />
                          {done ? <Check className="w-5 h-5" strokeWidth={3} /> : <Icon className="w-5 h-5" />}
                        </label>
                        <div className={cn('mt-1.5 text-[12px] font-medium text-center', done ? 'text-risk-low' : 'text-paper-600')}>
                          {step.title}
                        </div>
                        {archive && archive[step.dateKey] && (
                          <div className="text-[10px] text-paper-400 mt-0.5 text-center">
                            {formatDate(archive[step.dateKey] as string, false)}
                          </div>
                        )}
                      </div>
                      {idx < STEPS.length - 1 && (
                        <div className="w-10 flex-shrink-0 px-0.5 pt-5">
                          <div className={cn(
                            'h-0.5 w-full transition-colors duration-300',
                            lineDone ? 'bg-risk-low' : 'bg-paper-300'
                          )} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="p-2.5 rounded bg-paper-50 border border-paper-200">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="text-[11px] text-paper-500 block mb-1">最终赔付金额</label>
                    <div className="relative">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-paper-500 text-[13px]">¥</span>
                      <input
                        type="number"
                        value={finalAmountInput}
                        onChange={(e) => setFinalAmountInput(e.target.value)}
                        placeholder="0.00"
                        className="form-input pl-6 font-mono-num text-[13px]"
                      />
                    </div>
                  </div>
                  <button onClick={handleConfirmAmount} className="btn-primary text-[12px]">
                    确认
                  </button>
                </div>
                {archive?.finalAmount ? (
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-[10px] text-paper-400">已确认金额</span>
                    <span className="font-mono-num font-bold text-risk-high text-[13px]">
                      {formatCurrency(archive.finalAmount)}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            {/* B. 案件摘要沉淀 */}
            <div>
              <div className="text-[12px] font-semibold text-brand-700 mb-2 flex items-center gap-1">
                <span className="w-1 h-3 bg-brand-600 rounded-sm" />
                案件摘要沉淀
              </div>
              <div className="space-y-2.5">
                <div>
                  <label className="text-[11px] text-paper-500 block mb-1">案件摘要</label>
                  <textarea
                    className="form-textarea"
                    rows={5}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="记录案件关键脉络、争议焦点、处理策略和最终结果..."
                  />
                  <div className="text-[10px] text-paper-400 text-right mt-0.5">{summary.length} 字</div>
                </div>

                <div>
                  <label className="text-[11px] text-paper-500 block mb-1">经验教训</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      className="form-input flex-1 text-[12px]"
                      value={lessonInput}
                      onChange={(e) => setLessonInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLesson())}
                      placeholder="输入教训后按回车或点添加"
                    />
                    <button onClick={addLesson} className="btn-ghost text-[12px]">
                      <Plus className="w-3.5 h-3.5" />
                      添加
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2 min-h-[24px]">
                    {lessons.length === 0 && <span className="text-[11px] text-paper-400">暂无经验教训</span>}
                    {lessons.map((l) => (
                      <span
                        key={l}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-[11px]"
                      >
                        {l}
                        <button onClick={() => removeLesson(l)} className="hover:text-risk-high transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-paper-500 block mb-1">检索标签</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      className="form-input flex-1 text-[12px]"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                      placeholder="输入标签后按回车或点添加"
                    />
                    <button onClick={addTag} className="btn-ghost text-[12px]">
                      <Plus className="w-3.5 h-3.5" />
                      添加
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2 min-h-[24px]">
                    {tags.length === 0 && <span className="text-[11px] text-paper-400">暂无检索标签</span>}
                    {tags.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-risk-low/10 border border-risk-low/30 text-risk-low text-[11px]"
                      >
                        {t}
                        <button onClick={() => removeTag(t)} className="hover:text-risk-high transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button onClick={handleSaveArchive} className="btn-primary text-[12px] flex-1">
                    保存档案
                  </button>
                  <button
                    onClick={handleCloseCase}
                    disabled={!canClose || currentCase?.status === 'closed'}
                    className={cn(
                      'text-[12px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded font-medium transition-all duration-100 shadow-sm',
                      canClose && currentCase?.status !== 'closed'
                        ? 'bg-risk-low text-white hover:bg-green-700 active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed'
                        : 'bg-paper-200 text-paper-500 cursor-not-allowed'
                    )}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {currentCase?.status === 'closed' ? '已结案' : '结案归档'}
                  </button>
                </div>
                {!allStepsDone && currentCase?.status !== 'closed' && (
                  <div className="text-[10px] text-risk-high flex items-center gap-1">
                    <XCircle className="w-3 h-3" />
                    请完成三步骤确认后再结案
                  </div>
                )}
                {allStepsDone && (!archive?.finalAmount || archive.finalAmount <= 0) && (
                  <div className="text-[10px] text-risk-high flex items-center gap-1">
                    <XCircle className="w-3 h-3" />
                    请确认最终赔付金额
                  </div>
                )}
                {allStepsDone && archive?.finalAmount && archive.finalAmount > 0 && summary.trim().length === 0 && (
                  <div className="text-[10px] text-risk-medium flex items-center gap-1">
                    <XCircle className="w-3 h-3" />
                    建议填写案件摘要再结案
                  </div>
                )}
              </div>
            </div>

            {/* C. 相似案例参考 */}
            <div>
              <div className="text-[12px] font-semibold text-brand-700 mb-2 flex items-center gap-1">
                <span className="w-1 h-3 bg-brand-600 rounded-sm" />
                <span className="flex items-center gap-1">
                  <Search className="w-3.5 h-3.5" />
                  相似案例参考
                  <span className="text-[10px] font-normal text-paper-400">（只读，按服务项目相似度匹配）</span>
                </span>
              </div>

              {referableCases.length === 0 ? (
                <div className="py-6 text-center text-paper-400 text-sm border border-dashed border-paper-300 rounded">
                  暂无历史相似案例
                </div>
              ) : (
                <div className="space-y-2">
                  {referableCases.map(({ case: refCase, archive: refArchive, score }) => (
                    <div
                      key={refCase.id}
                      onClick={() => refArchive && setDetailCase({ case: refCase, archive: refArchive })}
                      className="p-2.5 rounded border border-paper-200 bg-paper-50 hover:bg-white hover:border-brand-300 hover:shadow-sm cursor-pointer transition-all duration-150"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono-num text-[12px] font-semibold text-brand-800">{refCase.id}</div>
                          <div className="text-[10px] text-paper-400 mt-0.5">
                            结案 {formatDate(refArchive.closedAt, false)} · 匹配度 {Math.round((referableCases[0].score > 0 ? (score / referableCases[0].score) * 100 : 0))}%
                          </div>
                        </div>
                        <span className={`badge badge-${refCase.riskLevel}`}>{RISK_LEVEL_LABEL[refCase.riskLevel]}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {refArchive.tags.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="inline-block px-1.5 py-0.5 rounded bg-brand-50 border border-brand-100 text-brand-600 text-[10px]"
                          >
                            {t}
                          </span>
                        ))}
                        {refArchive.tags.length > 3 && (
                          <span className="inline-block px-1.5 py-0.5 text-[10px] text-paper-400">+{refArchive.tags.length - 3}</span>
                        )}
                      </div>
                      <div className="mt-1.5 text-[11px] text-paper-600 line-clamp-2 leading-relaxed">
                        {refArchive.caseSummary || '暂无摘要'}
                      </div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-[10px] text-paper-400">{refCase.customer.name} · {refCase.storeName}</span>
                        <span className="font-mono-num font-bold text-[12px] text-risk-high">
                          {formatCurrency(refArchive.finalAmount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 详情 Modal */}
            {detailCase && (
              <div
                className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-900/40 backdrop-blur-sm p-4"
                onClick={() => setDetailCase(null)}
              >
                <div
                  className="bg-white rounded-lg shadow-2xl w-full max-w-lg max-h-[80vh] overflow-hidden border border-paper-300 flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="panel-header border-b">
                    <div className="panel-title">
                      <FileText className="w-4 h-4 text-brand-600" />
                      案例详情 - {detailCase.case.id}
                    </div>
                    <button
                      onClick={() => setDetailCase(null)}
                      className="p-1 rounded hover:bg-brand-50 text-paper-500 hover:text-brand-700 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-4 overflow-auto space-y-3 text-[13px]">
                    <div className="grid grid-cols-2 gap-2 text-[12px]">
                      <div className="p-2 rounded bg-paper-50">
                        <div className="text-paper-500 text-[11px]">顾客</div>
                        <div className="font-medium text-brand-800">{detailCase.case.customer.name}</div>
                      </div>
                      <div className="p-2 rounded bg-paper-50">
                        <div className="text-paper-500 text-[11px]">门店/医师</div>
                        <div className="font-medium text-brand-800 truncate">{detailCase.case.storeName}</div>
                        <div className="text-[10px] text-paper-400">{detailCase.case.doctorName}</div>
                      </div>
                      <div className="p-2 rounded bg-paper-50">
                        <div className="text-paper-500 text-[11px]">风险等级</div>
                        <span className={`badge badge-${detailCase.case.riskLevel}`}>{RISK_LEVEL_LABEL[detailCase.case.riskLevel]}</span>
                      </div>
                      <div className="p-2 rounded bg-paper-50">
                        <div className="text-paper-500 text-[11px]">结案日期</div>
                        <div className="font-medium text-brand-800">{formatDate(detailCase.archive.closedAt, false)}</div>
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-paper-500 mb-1">服务项目</div>
                      <div className="flex flex-wrap gap-1">
                        {detailCase.case.services.map((s) => (
                          <span key={s.name} className="badge bg-brand-50 text-brand-700 border border-brand-200">
                            {s.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-paper-500 mb-1">检索标签</div>
                      <div className="flex flex-wrap gap-1">
                        {detailCase.archive.tags.length === 0 && <span className="text-[11px] text-paper-400">暂无</span>}
                        {detailCase.archive.tags.map((t) => (
                          <span key={t} className="badge bg-risk-low/10 text-risk-low border border-risk-low/30">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-paper-500 mb-1">案件摘要</div>
                      <div className="p-2.5 rounded bg-paper-50 border border-paper-200 text-[12px] leading-relaxed text-brand-800">
                        {detailCase.archive.caseSummary || '暂无摘要'}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-paper-500 mb-1">经验教训</div>
                      <div className="space-y-1">
                        {detailCase.archive.lessons.length === 0 && <span className="text-[11px] text-paper-400">暂无</span>}
                        {detailCase.archive.lessons.map((l, i) => (
                          <div key={i} className="flex items-start gap-1.5 text-[12px] text-brand-700">
                            <span className="mt-0.5 w-4 h-4 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                              {i + 1}
                            </span>
                            <span>{l}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded bg-risk-high/5 border border-risk-high/20 flex items-center justify-between">
                      <span className="text-[12px] text-paper-600">最终赔付金额</span>
                      <span className="font-mono-num font-bold text-lg text-risk-high">
                        {formatCurrency(detailCase.archive.finalAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </PanelFrame>
  );
}
