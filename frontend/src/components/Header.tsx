import { Clapperboard, Download, Save, Cloud, LogOut, Loader2 } from 'lucide-react';
import { useProjectStore } from '../state/projectStore';
import { projectService } from '../services/projects';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export const Header = ({ onLogout }: { onLogout: () => void }) => {
  const { projectName, projectId, clips } = useProjectStore();
  const [syncing, setSyncing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleSync = async () => {
    if (!projectId) return;
    setSyncing(true);
    try {
      await projectService.syncClips(projectId, clips);
    } catch (err) {
      console.error("Sync failed", err);
    } finally {
      setSyncing(false);
    }
  };

  const handleExport = async () => {
    if (!projectId) return;
    setExporting(true);
    try {
      const result = await projectService.export(projectId);
      console.log("Export started:", result);
      alert(`Export started! Job ID: ${result.job_id}`);
    } catch (err) {
      console.error("Export failed", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <header className="h-14 bg-white/[0.03] backdrop-blur-xl flex items-center justify-between px-6 border-b border-white/5 z-50">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 p-1.5 bg-brand-primary/10 rounded-xl border border-brand-primary/20">
          <Clapperboard className="w-5 h-5 text-brand-primary" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-sm font-bold text-white tracking-wide">{projectName}</h1>
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${projectId ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-white/20'}`} />
            <span className="text-[10px] font-medium text-white/40 uppercase tracking-widest">
              {projectId ? 'Synced' : 'Local Mode'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={handleSync}
          disabled={!projectId || syncing}
          className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg border border-white/5 transition-all group disabled:opacity-50"
        >
          {syncing ? (
            <Cloud className="w-4 h-4 text-brand-primary animate-pulse" />
          ) : (
            <Save className="w-4 h-4 text-white/40 group-hover:text-white transition-colors" />
          )}
          <span className="text-xs font-semibold text-white/60 group-hover:text-white">
            {syncing ? 'Syncing...' : 'Save Draft'}
          </span>
        </Button>
        <div className="h-4 w-[1px] bg-white/10 mx-1" />
        <Button
          onClick={handleExport}
          disabled={!projectId || exporting}
          className="flex items-center gap-2 px-4 py-2 bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl shadow-lg shadow-brand-primary/20 transition-all font-bold text-sm active:scale-[0.98] disabled:opacity-50"
        >
          {exporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          {exporting ? 'Exporting...' : 'Export'}
        </Button>
        <div className="h-4 w-[1px] bg-white/10 mx-1" />
        <Button
          onClick={onLogout}
          className="p-2 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all group"
        >
          <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
        </Button>
      </div>
    </header>
  );
};
