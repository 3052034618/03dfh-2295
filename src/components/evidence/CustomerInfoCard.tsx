import { UserRound } from 'lucide-react';
import { useCaseStore } from '@/store/useCaseStore';
import { maskPhone, maskIdCard, formatCurrency } from '@/utils/formatters';
import { RISK_LEVEL_LABEL } from '@/types';

const GENDER_LABEL: Record<string, string> = {
  male: '男',
  female: '女',
};

export default function CustomerInfoCard() {
  const { selectedCaseId, cases } = useCaseStore();
  const selectedCase = cases.find((c) => c.id === selectedCaseId);

  if (!selectedCase) return null;

  const { customer, storeName, doctorName, paymentRecord, services, totalAmount, riskLevel } = selectedCase;

  const infoRows = [
    { label: '姓名', value: customer.name },
    { label: '性别', value: GENDER_LABEL[customer.gender || ''] || '-' },
    { label: '年龄', value: customer.age ? `${customer.age}岁` : '-' },
    { label: '电话', value: maskPhone(customer.phone) },
    { label: '身份证', value: maskIdCard(customer.idCard) },
    { label: '门店', value: storeName },
    { label: '主诊医生', value: doctorName },
    { label: '风险等级', value: RISK_LEVEL_LABEL[riskLevel] },
  ];

  return (
    <div className="border border-paper-300 rounded bg-white overflow-hidden">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-paper-300 bg-paper-50">
        <UserRound className="w-4 h-4 text-brand-600" />
        <h4 className="font-serif-title text-[14px] font-semibold text-brand-800">顾客基础信息</h4>
      </div>

      <div className="p-3 space-y-3">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
          {infoRows.map((row) => (
            <div key={row.label} className="flex items-start">
              <span className="label-colon w-20 shrink-0 pt-0.5">{row.label}</span>
              <span className="text-[13px] text-brand-900 flex-1 break-all">{row.value}</span>
            </div>
          ))}
          <div className="col-span-2 flex items-start">
            <span className="label-colon w-20 shrink-0 pt-0.5">付款记录</span>
            <span className="text-[13px] text-brand-900 flex-1 break-words leading-relaxed">{paymentRecord}</span>
          </div>
        </div>

        <div className="divider-hairline" />

        <div>
          <div className="flex items-center mb-2">
            <span className="label-colon w-20 shrink-0">消费项目</span>
            <div className="flex-1 text-[12px] text-paper-500">共 {services.length} 项</div>
          </div>
          <div className="ml-[84px] border border-paper-300 rounded overflow-hidden">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-paper-50 border-b border-paper-300">
                  <th className="text-left px-3 py-1.5 font-medium text-paper-600 text-[12px]">项目名称</th>
                  <th className="text-left px-3 py-1.5 font-medium text-paper-600 text-[12px] w-28">消费日期</th>
                  <th className="text-right px-3 py-1.5 font-medium text-paper-600 text-[12px] w-28">金额</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s, idx) => (
                  <tr key={idx} className="border-b border-paper-200 last:border-b-0">
                    <td className="px-3 py-1.5 text-brand-900">{s.name}</td>
                    <td className="px-3 py-1.5 text-brand-800">{s.date}</td>
                    <td className="px-3 py-1.5 text-right font-mono-num text-brand-900">{formatCurrency(s.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-brand-50">
                  <td colSpan={2} className="px-3 py-1.5 font-medium text-brand-800 text-right">合计</td>
                  <td className="px-3 py-1.5 text-right font-mono-num font-semibold text-brand-900">{formatCurrency(totalAmount)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
