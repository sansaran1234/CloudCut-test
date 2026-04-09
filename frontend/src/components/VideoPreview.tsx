import { Maximize2, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useProjectStore } from '../state/projectStore';

export const VideoPreview = () => {
  const { isPlaying, setIsPlaying, currentTimeMs } = useProjectStore();

  return (
    <main className="flex-1 flex flex-col bg-bg-deep relative">
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="aspect-video w-full max-w-4xl bg-white/[0.03] backdrop-blur-xl border border-white/5 rounded-2xl shadow-3xl overflow-hidden relative group">
          {/* Placeholder for Video Player */}
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="text-center space-y-2 opacity-50 group-hover:opacity-100 transition-opacity">
              <Play className="w-12 h-12 text-white mx-auto" />
              <p className="text-sm font-medium text-white/40">Preview Screen</p>
            </div>
          </div>

          {/* Player controls Overlay */}
          <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={() => setIsPlaying(!isPlaying)} className="text-white hover:text-brand-primary transition-colors">
                  {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                </button>
                <div className="flex items-center gap-2">
                   <SkipBack className="w-4 h-4 text-white/60 hover:text-white cursor-pointer" />
                   <SkipForward className="w-4 h-4 text-white/60 hover:text-white cursor-pointer" />
                </div>
                <span className="text-[11px] font-mono text-white/80">
                  {new Date(currentTimeMs).toISOString().substr(14, 5)}:
                  <span className="text-white/40">{Math.floor((currentTimeMs % 1000) / 10).toString().padStart(2, '0')}</span>
                </span>
              </div>

              <div className="flex items-center gap-4">
                <Volume2 className="w-4 h-4 text-white/60 hover:text-white cursor-pointer" />
                <Maximize2 className="w-4 h-4 text-white/60 hover:text-white cursor-pointer" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Playback Controls Bar */}
      <div className="h-12 border-t border-white/5 flex items-center justify-center gap-6 px-4">
        <div className="flex items-center gap-4">
          <button className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-all">
            <SkipBack className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl"
          >
            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>
          <button className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-all">
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>
    </main>
  );
};
