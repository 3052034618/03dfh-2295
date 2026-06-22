import { useState, useRef, useEffect } from 'react';
import { Scale, Search, Bell, ChevronDown, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TopBar() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="搜索案件编号/姓名/门店"
            className={cn(
              'w-full rounded border border-white/10 bg-white/10 py-1.5 pl-9 pr-3',
              'text-[13px] text-white placeholder:text-white/50',
              'focus:border-white/30 focus:bg-white/15 focus:outline-none focus:ring-1 focus:ring-white/20',
              'transition-colors duration-150'
            )}
          />
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded text-white/80 hover:bg-white/10 hover:text-white transition-colors duration-100"
          title="通知"
        >
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-risk-high" />
        </button>

        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setUserMenuOpen((v) => !v)}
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
