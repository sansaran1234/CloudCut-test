import { Clapperboard, Download, Save } from 'lucide-react';

export const Header = () => {
  return (
    <header className="h-14 bg-white/[0.03] backdrop-blur-xl flex items-center justify-between px-6 border-b border-white/5 z-50">
      <div className="flex items-center gap-2">
        <div className="bg-brand-primary p-1.5 rounded-lg shadow-lg shadow-brand-primary/20">
          <Clapperboard className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
          CloudCut
        </span>
        <span className="ml-4 text-xs font-medium text-white/40 border border-white/10 px-2 py-0.5 rounded-full uppercase tracking-widest">
          Untitled Project
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button className="flex items-center gap-2 text-sm font-medium text-white/60 hover:text-white transition-colors px-3 py-1.5 rounded-md hover:bg-white/5">
          <Save className="w-4 h-4" />
          Save
        </button>
        <button className="flex items-center gap-2 bg-brand-primary hover:bg-brand-primary/90 text-white text-sm font-medium px-4 py-1.5 rounded-md shadow-lg shadow-brand-primary/20 transition-all active:scale-95">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>
    </header>
  );
};
