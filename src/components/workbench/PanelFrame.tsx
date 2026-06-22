import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { usePanelStore } from '@/store/useCaseStore';
import type { PanelKey } from '@/store/useCaseStore';
import { cn } from '@/lib/utils';
import PanelHeader from './PanelHeader';

interface PanelFrameProps {
  panelKey: PanelKey;
  title: string;
  icon: LucideIcon;
  badge?: ReactNode;
  children: ReactNode;
  className?: string;
  defaultHeight?: string;
}

export default function PanelFrame({
  panelKey,
  title,
  icon,
  badge,
  children,
  className,
  defaultHeight = '300px',
}: PanelFrameProps) {
  const { collapsed, maximized, toggleCollapse, toggleMaximize } = usePanelStore();

  const isCollapsed = collapsed[panelKey];
  const isMaximized = maximized === panelKey;

  const showOverlay = maximized !== null;

  return (
    <>
      {showOverlay && !isMaximized && (
        <div className="fixed inset-0 z-40 bg-black/20 pointer-events-none" />
      )}

      <div
        className={cn(
          'panel-frame transition-all duration-200',
          isMaximized && 'fixed inset-4 z-50 rounded-lg',
          className
        )}
        style={{
          height: isCollapsed ? undefined : defaultHeight,
          minHeight: isCollapsed ? undefined : '200px',
        }}
      >
        <PanelHeader
          title={title}
          icon={icon}
          badge={badge}
          isCollapsed={isCollapsed}
          isMaximized={isMaximized}
          onCollapse={() => toggleCollapse(panelKey)}
          onMaximize={() => toggleMaximize(panelKey)}
        />
        {!isCollapsed && (
          <div className="flex-1 overflow-auto">{children}</div>
        )}
      </div>
    </>
  );
}
