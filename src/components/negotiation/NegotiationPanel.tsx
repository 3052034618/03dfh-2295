import { Handshake } from 'lucide-react';
import PanelFrame from '@/components/workbench/PanelFrame';
import ClaimVsOpinion from './ClaimVsOpinion';
import NegotiationTimeline from './NegotiationTimeline';

export default function NegotiationPanel() {
  return (
    <PanelFrame
      icon={Handshake}
      title="协商方案"
      panelKey="negotiation"
      className="h-full"
    >
      <div className="flex flex-col min-h-0 h-full">
        <div className="shrink-0 border-b border-paper-200 bg-paper-50/50">
          <ClaimVsOpinion />
        </div>
        <div className="flex-1 min-h-0 overflow-auto">
          <NegotiationTimeline />
        </div>
      </div>
    </PanelFrame>
  );
}
