import type { LucideIcon } from 'lucide-react';
import { Minimize2, Maximize2, Minimize } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PanelHeaderProps {
  title: string;
  icon: LucideIcon;
  badge?: ReactNode;
  onCollapse?: () => void;
  onMaximize?: () => void;
  isCollapsed?: boolean;
  isMaximized?: boolean;
}

export default function PanelHeader({
  title,
  icon: Icon,
  badge,
  onCollapse,
  onMaximize,
  isCollapsed = false,
  isMaximized = false,
}: PanelHeaderProps) {
  return (
    <div className="panel-header">
      <div className="flex items-center gap-2">
        <Icon className={cn('h-4 w-4 text-brand-700 shrink-0')} />
        <span className="panel-title">{title}</span>
        {badge}
      </div>
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          onClick={onCollapse}
          className={cn(
            'inline-flex h-7 w-7 items-center justify-center rounded',
            'text-paper-500 hover:text-brand-700 hover:bg-brand-50',
            'transition-colors duration-100'
          )}
          title={isCollapsed ? '展开' : '折叠'}
        >
          <Minimize2
            className={cn(
              'h-3.5 w-3.5 transition-transform duration-200',
              isCollapsed && 'rotate-180'
            )}
          />
        </button>
        <button
          type="button"
          onClick={onMaximize}
          className={cn(
            'inline-flex h-7 w-7 items-center justify-center rounded',
            'text-paper-500 hover:text-brand-700 hover:bg-brand-50',
            'transition-colors duration-100'
          )}
          title={isMaximized ? '还原' : '最大化'}
        >
          {isMaximized ? (
            <Minimize className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
