import { SlidersHorizontal } from 'lucide-react';

export const InspectorPanel = () => {
  return (
    <aside className="w-full min-w-0 bg-white/[0.02] backdrop-blur-xl border-l border-white/5 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-white/40" />
          <h2 className="text-sm font-semibold text-white/80 uppercase tracking-widest">Inspector</h2>
        </div>
        <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest">No Selection</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
          <div className="text-xs font-medium text-white/70">Transform</div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <div className="text-[10px] text-white/30 uppercase tracking-widest">X</div>
              <input className="w-full rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-xs text-white/80 outline-none focus:border-brand-primary/50" />
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/30 uppercase tracking-widest">Y</div>
              <input className="w-full rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-xs text-white/80 outline-none focus:border-brand-primary/50" />
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/30 uppercase tracking-widest">Scale</div>
              <input className="w-full rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-xs text-white/80 outline-none focus:border-brand-primary/50" />
            </div>
            <div className="space-y-1">
              <div className="text-[10px] text-white/30 uppercase tracking-widest">Rotate</div>
              <input className="w-full rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-xs text-white/80 outline-none focus:border-brand-primary/50" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
          <div className="text-xs font-medium text-white/70">Appearance</div>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/50">Opacity</span>
              <span className="text-xs font-mono text-white/60">100%</span>
            </div>
            <input type="range" className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-primary" />
          </div>
        </div>
      </div>
    </aside>
  );
};

