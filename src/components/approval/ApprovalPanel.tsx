import { useState } from 'react';
import { FileCheck2, FileText, FileDown } from 'lucide-react';
import PanelFrame from '@/components/workbench/PanelFrame';
import { useCaseStore } from '@/store/useCaseStore';
import { formatCurrency } from '@/utils/formatters';
import ApprovalHistory from './ApprovalHistory';

const DEFAULT_TEMPLATE = `经审核，本案件证据链完整，事实清楚。

一、案件基本情况
顾客因[手术/服务项目]产生争议，主张金额[主张金额]元。经核查：
1. 术前告知流程[完善/存在瑕疵]；
2. 手术/服务操作[符合规范/需进一步核实]；
3. 顾客诉求[合理部分/缺乏依据]。

二、赔付方案评估
协商方案赔付金额为[协商金额]元，经比对同类案例及授权标准，该金额：
- [ ] 在授权范围内
- [ ] 超出授权范围，需上报上级审批

三、法律风险评估
1. 诉讼风险：[低/中/高]，主要风险点为[风险点描述]；
2. 监管风险：[低/中/高]，主要风险点为[风险点描述]；
3. 舆情风险：[低/中/高]，主要风险点为[风险点描述]。

四、审核意见
建议[通过/驳回]本赔付方案。
[若通过]：请在签署赔付协议时附加保密条款，约定顾客不得向第三方披露本案细节；
[若驳回]：建议按以下方向调整：[调整建议]。

法务审核人：__________
审核日期：__________`;

export default function ApprovalPanel() {
  const { selectedCaseId, cases } = useCaseStore();
  const selectedCase = cases.find((c) => c.id === selectedCaseId);

  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);

  const handleInsertTemplate = () => {
    let filled = DEFAULT_TEMPLATE;
    if (selectedCase) {
      const serviceNames = selectedCase.services.map((s) => s.name).join('、');
      filled = filled
        .replace('[手术/服务项目]', serviceNames)
        .replace('[主张金额]', formatCurrency(selectedCase.claimAmount || 0, ''))
        .replace('[协商金额]', formatCurrency(selectedCase.bottomLineAmount || selectedCase.initialOpinionAmount || 0, ''));
    }
    setTemplate(filled);
  };

  const handleExportPDF = () => {
    const content = `法务审核模板\n\n${template}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `法务审核模板_${selectedCaseId || '案件'}_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <PanelFrame
      icon={FileCheck2}
      title="审批意见"
      panelKey="approval"
      className="h-full"
    >
      <div className="flex flex-col min-h-0 h-full">
        <div className="shrink-0 border-b border-paper-200 p-4 bg-paper-50/50">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-brand-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-brand-600" />
              </div>
              <div>
                <div className="font-semibold text-sm text-brand-900">法务审核模板</div>
                <div className="text-xs text-paper-500">可编辑，用于生成审批意见文书</div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleInsertTemplate}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-medium rounded border border-brand-200 transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                插入模板
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-medium rounded border border-green-200 transition-colors"
              >
                <FileDown className="w-3.5 h-3.5" />
                导出PDF
              </button>
            </div>
          </div>
          <textarea
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            rows={10}
            className="w-full px-3 py-2.5 border border-paper-300 rounded text-sm leading-relaxed bg-white resize-y font-sans focus:outline-none focus:ring-2 focus:ring-brand-400/50 focus:border-brand-400 placeholder-paper-400"
            placeholder="请输入法务审核意见..."
          />
        </div>

        <div className="flex-1 min-h-0 overflow-auto">
          <ApprovalHistory />
        </div>
      </div>
    </PanelFrame>
  );
}
