import { useState, useRef, useEffect } from 'react';
import { Scale, Search, Bell, ChevronDown, User, Database, Download, RotateCcw, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCaseStore } from '@/store/useCaseStore';

export default function TopBar() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [dataMenuOpen, setDataMenuOpen] = useState(false);
  const filters = useCaseStore((s) => s.filters);
  const setFilterKeyword = useCaseStore((s) => s.setFilterKeyword);
  const getCaseStats = useCaseStore((s) => s.getCaseStats);
  const getClosedCasesCount = useCaseStore((s) => s.getClosedCasesCount);
  const exportArchiveData = useCaseStore((s) => s.exportArchiveData);
  const resetToDemo = useCaseStore((s) => s.resetToDemo);

  const [searchValue, setSearchValue] = useState(filters.keyword);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const dataMenuRef = useRef<HTMLDivElement>(null);

  const stats = getCaseStats();
  const badgeCount = stats.pending + stats.critical;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
      if (dataMenuRef.current && !dataMenuRef.current.contains(target)) {
        setDataMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    setFilterKeyword(value);
  };

  const handleClearSearch = () => {
    setSearchValue('');
    setFilterKeyword('');
  };

  const handleExportArchive = () => {
    const jsonStr = exportArchiveData();
    const count = getClosedCasesCount();
    const now = new Date();
    const yyyymmdd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const filename = `归档数据_${yyyymmdd}.json`;
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDataMenuOpen(false);
    setUserMenuOpen(false);
    alert(`导出成功，共 ${count} 条结案数据`);
  };

  const handleResetDemo = () => {
    if (confirm('确定要恢复演示数据吗？当前所有本地编辑的案件、证据、协商、审批记录将被清空并重置为默认演示数据。')) {
      resetToDemo();
      setDataMenuOpen(false);
      alert('已恢复演示数据');
    }
  };

  const handleClearStorage = () => {
    if (confirm('确定清空所有案件数据吗？此操作不可撤销！')) {
      localStorage.removeItem('medlegal_casestore_v1');
      location.reload();
    }
  };

  return (
    <header
      className="flex items-center border-b border-paper-300 bg-[#1E3A5F] px-4"
      style={{ height: '52px' }}
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded bg-white/10">
          <Scale className="h-4.5 w-4.5 text-white" />
        </div>
        <h1 className="font-serif-title text-[17px] font-semibold text-white tracking-[0.03em]">
          医美集团客诉赔付协商工作台
        </h1>
      </div>

      <div className="mx-auto flex max-w-md flex-1 px-8">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-paper-400" />
          <input
            type="text"
            value={searchValue}
            onChange={handleSearchChange}
            placeholder="搜索案件编号/姓名/门店"
            className={cn(
              'w-full rounded border border-white/10 bg-white/10 py-1.5 pl-9',
              searchValue ? 'pr-9' : 'pr-3',
              'text-[13px] text-white placeholder:text-white/50',
              'focus:border-white/30 focus:bg-white/15 focus:outline-none focus:ring-1 focus:ring-white/20',
              'transition-colors duration-150'
            )}
          />
          {searchValue && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-white/60 hover:bg-white/10 hover:text-white transition-colors duration-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded text-white/80 hover:bg-white/10 hover:text-white transition-colors duration-100"
          title="通知"
        >
          <Bell className="h-4.5 w-4.5" />
          {badgeCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex min-h-[16px] min-w-[16px] items-center justify-center rounded-full bg-risk-high px-1 text-[10px] font-semibold text-white leading-none">
              {badgeCount > 99 ? '99+' : badgeCount}
            </span>
          )}
        </button>

        <div className="relative" ref={dataMenuRef}>
          <button
            type="button"
            onClick={() => {
              setDataMenuOpen((v) => !v);
              setUserMenuOpen(false);
            }}
            className={cn(
              'inline-flex items-center gap-1 px-2.5 h-9 rounded text-white/85 hover:bg-white/10 hover:text-white text-[12.5px]',
              'transition-colors duration-100',
              dataMenuOpen && 'bg-white/10'
            )}
          >
            <Database className="h-4 w-4" />
            <span>数据</span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 text-white/70 transition-transform duration-150',
                dataMenuOpen && 'rotate-180'
              )}
            />
          </button>

          {dataMenuOpen && (
            <div
              className={cn(
                'absolute right-0 top-full z-50 mt-1 w-44 overflow-hidden rounded border border-paper-300',
                'bg-white shadow-lg'
              )}
            >
              <div className="py-1">
                <button
                  type="button"
                  onClick={handleExportArchive}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-brand-800 hover:bg-brand-50 transition-colors duration-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  导出归档数据
                </button>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-brand-800 hover:bg-brand-50 transition-colors duration-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  恢复演示数据
                </button>
                <div className="my-1 border-t border-paper-200" />
                <button
                  type="button"
                  onClick={handleClearStorage}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-risk-high hover:bg-risk-50 transition-colors duration-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  清空本地存储
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen((v) => !v);
              setDataMenuOpen(false);
            }}
            className={cn(
              'flex items-center gap-2 rounded px-2 py-1',
              'text-white/90 hover:bg-white/10 hover:text-white',
              'transition-colors duration-100',
              userMenuOpen && 'bg-white/10'
            )}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="flex flex-col items-start leading-tight">
              <span className="text-[13px] font-medium">法务主管 李某</span>
              <span className="text-[11px] text-white/60">管理员</span>
            </div>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 text-white/70 transition-transform duration-150',
                userMenuOpen && 'rotate-180'
              )}
            />
          </button>

          {userMenuOpen && (
            <div
              className={cn(
                'absolute right-0 top-full z-50 mt-1 w-44 overflow-hidden rounded border border-paper-300',
                'bg-white shadow-lg'
              )}
            >
              <div className="border-b border-paper-200 px-3 py-2.5">
                <div className="text-[13px] font-medium text-brand-900">法务主管 李某</div>
                <div className="text-[11px] text-paper-500">li@yimeigroup.com</div>
              </div>
              <div className="py-1">
                <button
                  type="button"
                  onClick={handleExportArchive}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-brand-800 hover:bg-brand-50 transition-colors duration-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  导出归档数据
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-brand-800 hover:bg-brand-50 transition-colors duration-100"
                >
                  <User className="h-3.5 w-3.5" />
                  个人设置
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-brand-800 hover:bg-brand-50 transition-colors duration-100"
                >
                  退出登录
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
