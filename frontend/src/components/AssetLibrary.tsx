import React, { useRef, useState } from 'react';
import { FileVideo, Plus, Search, Upload, Loader2 } from 'lucide-react';
import { useProjectStore } from '../state/projectStore';
import { assetService } from '../services/assets';

export const AssetLibrary = () => {
  const assets = useProjectStore((state) => state.assets);
  const addAsset = useProjectStore((state) => (asset: any) => 
    useProjectStore.setState((state) => ({ assets: [...state.assets, asset] }))
  );
  const updateAsset = useProjectStore((state) => (id: string, updates: any) =>
    useProjectStore.setState((state) => ({
      assets: state.assets.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    }))
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Mock projectId for now
      const projectId = '00000000-0000-0000-0000-000000000000';
      const assetId = await assetService.upload(projectId, file);
      
      const newAsset = {
        id: assetId,
        name: file.name,
        duration_ms: 0,
        status: 'processing' as const
      };
      
      addAsset(newAsset);

      // Simple polling (Improvement: use WebSockets or better polling)
      const poll = setInterval(async () => {
        try {
          // This endpoint is skeleton in main.rs, would need implementation
          // For now we'll just simulate it completing after 3s
          setTimeout(() => {
            updateAsset(assetId, { status: 'ready', duration_ms: 5000 });
            clearInterval(poll);
          }, 3000);
        } catch (err) {
          clearInterval(poll);
        }
      }, 2000);

    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <aside className="w-full min-w-0 bg-white/[0.02] backdrop-blur-xl border-r border-white/5 flex flex-col h-full overflow-hidden">
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white/80 uppercase tracking-widest">Assets</h2>
          <button className="p-1.5 hover:bg-white/5 rounded-md text-white/60 hover:text-white transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input 
            type="text" 
            placeholder="Search assets..." 
            className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-brand-primary/50 transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="video/mp4" 
          onChange={handleUpload}
        />
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full group flex flex-col items-center justify-center gap-2 p-6 rounded-xl border border-dashed border-white/10 hover:border-brand-primary/50 hover:bg-brand-primary/5 transition-all text-white/40 hover:text-brand-primary disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin text-brand-primary" />
          ) : (
            <Upload className="w-6 h-6 group-hover:scale-110 transition-transform" />
          )}
          <span className="text-xs font-medium">{uploading ? 'Uploading...' : 'Upload Media'}</span>
        </button>

        {assets.map((asset) => (
          <div 
            key={asset.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/json', JSON.stringify(asset));
              e.dataTransfer.effectAllowed = 'copy';
            }}
            className="group p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 transition-all cursor-grab active:cursor-grabbing"
          >
            <div className="flex items-center gap-3">
              <div className="w-16 h-10 bg-white/5 rounded-md flex items-center justify-center overflow-hidden border border-white/5">
                <FileVideo className="w-5 h-5 text-white/20 group-hover:text-brand-primary transition-colors" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-white/80 truncate">{asset.name}</p>
                <p className="text-[10px] text-white/40">
                  {asset.status === 'processing' ? 'Processing...' : `${(asset.duration_ms / 1000).toFixed(1)}s`}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};
