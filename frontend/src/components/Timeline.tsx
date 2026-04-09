import React, { useRef } from 'react';
import { useProjectStore } from '../state/projectStore';
import { Scissors, ZoomIn, ZoomOut } from 'lucide-react';
import { PlaybackControlsBar } from './PlaybackControlsBar';

export const Timeline = () => {
  const { currentTimeMs, totalDurationMs, setCurrentTime, isPlaying, setIsPlaying } = useProjectStore();
  const timelineRef = useRef<HTMLDivElement>(null);

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = Math.max(0, Math.min(totalDurationMs, percentage * totalDurationMs));
    setCurrentTime(newTime);
  };

  const playheadPosition = (currentTimeMs / totalDurationMs) * 100;

  return (
    <div className="h-full min-h-0 bg-white/[0.03] backdrop-blur-3xl border-t border-white/5 flex flex-col shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
      {/* Timeline Toolbar */}
      <div className="h-12 border-b border-white/5 relative flex items-center px-4">
        <div className="flex items-center gap-4">
          <button className="p-1.5 text-white/40 hover:text-white hover:bg-white/5 rounded-md transition-colors">
            <Scissors className="w-4 h-4" />
          </button>
          <div className="h-4 w-[1px] bg-white/10" />
          <div className="flex items-center gap-2">
            <ZoomOut className="w-4 h-4 text-white/40" />
            <input type="range" className="w-24 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-brand-primary" />
            <ZoomIn className="w-4 h-4 text-white/40" />
          </div>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2">
          <PlaybackControlsBar
            variant="toolbar"
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onSkipBack={() => setCurrentTime(Math.max(0, currentTimeMs - 1000))}
            onSkipForward={() => setCurrentTime(Math.min(totalDurationMs, currentTimeMs + 1000))}
          />
        </div>
        
        <div className="ml-auto text-[10px] font-mono text-white/40 uppercase tracking-widest">
          Timeline / 1 Track
        </div>
      </div>

      {/* Rulers & Playhead */}
      <div className="flex-1 relative overflow-x-auto overflow-y-hidden bg-white/[0.02]">
        <div 
          ref={timelineRef}
          className="h-full relative min-w-full"
          style={{ width: `${Math.max(100, (totalDurationMs / 1000) * 10)}%` }} // Dynamic width based on zoom
          onClick={handleTimelineClick}
        >
          {/* Rulers */}
          <div className="h-6 border-b border-white/5 flex cursor-pointer">
            {Array.from({ length: Math.ceil(totalDurationMs / 1000) }).map((_, i) => (
              <div key={i} className="flex-none border-l border-white/10 h-full w-[40px] flex items-end px-1 pb-1">
                <span className="text-[9px] text-white/20 font-mono">{i}s</span>
              </div>
            ))}
          </div>

          {/* Tracks */}
          <div className="p-4 relative h-full">
            <div className="h-20 bg-white/5 rounded-xl border border-white/5 relative group">
               {/* Example Clip */}
               <div 
                className="absolute top-1 bottom-1 bg-brand-primary/20 border border-brand-primary/50 rounded-lg flex items-center px-3 cursor-move hover:bg-brand-primary/30 transition-colors"
                style={{ left: '10%', width: '25%' }}
               >
                 <span className="text-[10px] font-medium text-brand-primary truncate">Intro.mp4</span>
               </div>
               
               <div 
                className="absolute top-1 bottom-1 bg-brand-secondary/20 border border-brand-secondary/50 rounded-lg flex items-center px-3 cursor-move hover:bg-brand-secondary/30 transition-colors"
                style={{ left: '40%', width: '40%' }}
               >
                 <span className="text-[10px] font-medium text-brand-secondary truncate">Cooking_Vlog.mp4</span>
               </div>
            </div>
          </div>

          {/* Playhead */}
          <div 
            className="absolute top-1 bottom-0 w-[2px] bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)] z-50 pointer-events-none"
            style={{ left: `${playheadPosition}%` }}
          >
            <div className="absolute -top-1 -left-[5px] w-3 h-3 bg-red-500 rotate-45 rounded-sm" />
          </div>
        </div>
      </div>
    </div>
  );
};
