import { useState } from 'react';
import { Briefcase, FileText, Image, Upload, Pencil, Trash2, PlusCircle, Save, X, FilePlus } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { formatFileSize, formatDate } from '@/utils/formatters';
import { EvidenceCategory, EVIDENCE_CATEGORY_LABEL } from '@/types';
import { cn } from '@/lib/utils';
import PanelFrame from '../workbench/PanelFrame';
import CustomerInfoCard from './CustomerInfoCard';

const TAB_KEYS: EvidenceCategory[] = ['medical_record', 'imaging', 'consent', 'followup', 'communication'];
const FILE_TYPE_OPTIONS = ['PDF', '图片', 'Word', '其他'];

function toDatetimeLocalValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface AddFormState {
  category: EvidenceCategory;
  fileName: string;
  fileType: string;
  fileSizeKB: string;
  uploader: string;
  uploadedAt: string;
  remark: string;
}

function getDefaultFormState(defaultCategory: EvidenceCategory): AddFormState {
  return {
    category: defaultCategory,
    fileName: '',
    fileType: 'PDF',
    fileSizeKB: '256',
    uploader: '当前用户',
    uploadedAt: toDatetimeLocalValue(new Date()),
    remark: '',
  };
}

function EvidenceCard({
  item,
  onRemove,
  onUpdateRemark,
}: {
  item: ReturnType<typeof useCaseStore.getState>['evidenceMap'][string][number];
  onRemove: (id: string) => void;
  onUpdateRemark: (id: string, remark: string) => void;
}) {
  const isImage = item.fileType === 'image' || item.fileType === '图片';
  const Icon = isImage ? Image : FileText;
  const [editing, setEditing] = useState(false);
  const [remarkDraft, setRemarkDraft] = useState(item.remark || '');

  const startEdit = () => {
    setRemarkDraft(item.remark || '');
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
  };

  const saveEdit = () => {
    onUpdateRemark(item.id, remarkDraft);
    setEditing(false);
  };

  const handleRemove = () => {
    if (window.confirm('确认移除该资料吗？')) {
      onRemove(item.id);
    }
  };

  return (
    <div className="border border-paper-300 rounded bg-white p-2.5 hover:border-brand-400 hover:shadow-panel-hover transition-all duration-150 relative">
      <div className="absolute top-1.5 right-1.5 flex gap-1">
        <button
          type="button"
          onClick={startEdit}
          className="w-7 h-7 flex items-center justify-center rounded text-paper-500 hover:text-brand-700 hover:bg-brand-50 transition-colors"
          title="编辑备注"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleRemove}
          className="w-7 h-7 flex items-center justify-center rounded text-paper-500 hover:text-red-600 hover:bg-red-50 transition-colors"
          title="删除"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-start gap-2 pr-16">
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
          {editing ? (
            <div className="mt-1">
              <textarea
                value={remarkDraft}
                onChange={(e) => setRemarkDraft(e.target.value)}
                rows={2}
                className="w-full text-[11px] p-1.5 bg-paper-50 rounded border border-paper-200 leading-relaxed outline-none focus:border-brand-400"
                placeholder="添加备注..."
              />
              <div className="flex gap-1 mt-1 justify-end">
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="btn-ghost text-[11px] py-1 px-2"
                >
                  <X className="w-3 h-3" />
                  取消
                </button>
                <button
                  type="button"
                  onClick={saveEdit}
                  className="btn-primary text-[11px] py-1 px-2"
                >
                  <Save className="w-3 h-3" />
                  保存
                </button>
              </div>
            </div>
          ) : (
            item.remark && (
              <div className="text-[11px] text-brand-700 mt-1 p-1.5 bg-paper-50 rounded border border-paper-200 leading-relaxed">
                {item.remark}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ category, onAdd }: { category: EvidenceCategory; onAdd: (cat: EvidenceCategory) => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed border-paper-300 rounded mx-2">
      <div className="w-12 h-12 rounded-full bg-paper-100 flex items-center justify-center mb-2">
        <FilePlus className="w-5 h-5 text-paper-400" />
      </div>
      <div className="text-[13px] text-paper-500 mb-2">暂无{EVIDENCE_CATEGORY_LABEL[category]}文件</div>
      <button
        type="button"
        onClick={() => onAdd(category)}
        className="btn-ghost text-[12px]"
      >
        <PlusCircle className="w-3.5 h-3.5" />
        添加{EVIDENCE_CATEGORY_LABEL[category]}
      </button>
    </div>
  );
}

export default function EvidencePanel() {
  const [activeTab, setActiveTab] = useState<EvidenceCategory>('medical_record');
  const [formExpanded, setFormExpanded] = useState(false);
  const [form, setForm] = useState<AddFormState>(getDefaultFormState(activeTab));

  const { evidenceMap, selectedCaseId, addEvidence, removeEvidence, updateEvidenceRemark } = useCaseStore();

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

  const expandFormWithCategory = (cat: EvidenceCategory) => {
    setActiveTab(cat);
    setForm(getDefaultFormState(cat));
    setFormExpanded(true);
  };

  const collapseForm = () => {
    setFormExpanded(false);
  };

  const resetForm = () => {
    setForm(getDefaultFormState(activeTab));
  };

  const handleSubmit = () => {
    if (!selectedCaseId) return;
    if (!form.fileName.trim() || !form.uploader.trim()) return;

    const kbNum = parseFloat(form.fileSizeKB);
    const fileSizeBytes = isNaN(kbNum) ? 0 : kbNum * 1024;

    const dt = form.uploadedAt ? new Date(form.uploadedAt) : new Date();
    const uploadedAtStr = isNaN(dt.getTime())
      ? new Date().toISOString().slice(0, 16).replace('T', ' ')
      : dt.toISOString().slice(0, 16).replace('T', ' ');

    addEvidence(selectedCaseId, {
      category: form.category,
      fileName: form.fileName.trim(),
      fileType: form.fileType,
      fileSize: fileSizeBytes,
      uploader: form.uploader.trim(),
      uploadedAt: uploadedAtStr,
      remark: form.remark.trim() || undefined,
    });

    setActiveTab(form.category);
    resetForm();
    setFormExpanded(false);
  };

  const handleRemove = (evidenceId: string) => {
    if (!selectedCaseId) return;
    removeEvidence(selectedCaseId, evidenceId);
  };

  const handleUpdateRemark = (evidenceId: string, remark: string) => {
    if (!selectedCaseId) return;
    updateEvidenceRemark(selectedCaseId, evidenceId, remark);
  };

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
          <div className="flex items-center justify-between border-b border-paper-300 bg-paper-50 px-1">
            <div className="flex">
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
            <div className="px-3 text-[12px] text-paper-500">
              总数 <span className="font-medium text-brand-700">{allEvidence.length}</span> 份
            </div>
          </div>

          {!selectedCaseId ? (
            <div className="flex-1 min-h-0 flex items-center justify-center">
              <div className="text-[13px] text-paper-500">请先在左侧选择案件</div>
            </div>
          ) : (
            <>
              {formExpanded ? (
                <div className="border-b border-paper-200 bg-paper-50/60 p-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] text-paper-600">证据分类 <span className="text-red-500">*</span></label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value as EvidenceCategory })}
                        className="input-form text-[12px] py-1.5"
                      >
                        {TAB_KEYS.map((k) => (
                          <option key={k} value={k}>{EVIDENCE_CATEGORY_LABEL[k]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] text-paper-600">文件名称 <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        value={form.fileName}
                        onChange={(e) => setForm({ ...form, fileName: e.target.value })}
                        placeholder="输入文件名称"
                        className="input-form text-[12px] py-1.5"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] text-paper-600">文件类型</label>
                      <select
                        value={form.fileType}
                        onChange={(e) => setForm({ ...form, fileType: e.target.value })}
                        className="input-form text-[12px] py-1.5"
                      >
                        {FILE_TYPE_OPTIONS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] text-paper-600">文件大小(KB)</label>
                      <input
                        type="number"
                        min="0"
                        value={form.fileSizeKB}
                        onChange={(e) => setForm({ ...form, fileSizeKB: e.target.value })}
                        placeholder="例如：256"
                        className="input-form text-[12px] py-1.5"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] text-paper-600">上传人 <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        value={form.uploader}
                        onChange={(e) => setForm({ ...form, uploader: e.target.value })}
                        placeholder="输入上传人"
                        className="input-form text-[12px] py-1.5"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] text-paper-600">上传时间</label>
                      <input
                        type="datetime-local"
                        value={form.uploadedAt}
                        onChange={(e) => setForm({ ...form, uploadedAt: e.target.value })}
                        className="input-form text-[12px] py-1.5"
                      />
                    </div>
                    <div className="col-span-2 flex flex-col gap-1">
                      <label className="text-[11px] text-paper-600">备注</label>
                      <textarea
                        rows={2}
                        value={form.remark}
                        onChange={(e) => setForm({ ...form, remark: e.target.value })}
                        placeholder="添加备注（可选）"
                        className="input-form text-[12px] py-1.5 resize-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 mt-3">
                    <button
                      type="button"
                      onClick={collapseForm}
                      className="btn-ghost text-[12px]"
                    >
                      <X className="w-3.5 h-3.5" />
                      取消
                    </button>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={!form.fileName.trim() || !form.uploader.trim()}
                      className={cn(
                        'btn-primary text-[12px]',
                        (!form.fileName.trim() || !form.uploader.trim()) && 'opacity-50 cursor-not-allowed'
                      )}
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      加入资料包
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-b border-paper-200 p-2">
                  <button
                    type="button"
                    onClick={() => expandFormWithCategory(activeTab)}
                    className="btn-ghost text-[12px] w-full justify-center"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    新增资料到当前分类
                  </button>
                </div>
              )}

              <div className="flex-1 min-h-0 overflow-auto p-2">
                {filteredEvidence.length === 0 ? (
                  <EmptyState category={activeTab} onAdd={expandFormWithCategory} />
                ) : (
                  <div className="grid grid-cols-1 gap-2">
                    {filteredEvidence.map((item) => (
                      <EvidenceCard
                        key={item.id}
                        item={item}
                        onRemove={handleRemove}
                        onUpdateRemark={handleUpdateRemark}
                      />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </PanelFrame>
  );
}
