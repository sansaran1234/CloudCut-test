import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';

type PlaybackControlsBarProps = {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSkipBack?: () => void;
  onSkipForward?: () => void;
};

export const PlaybackControlsBar = ({
  isPlaying,
  onTogglePlay,
  onSkipBack,
  onSkipForward,
}: PlaybackControlsBarProps) => {
  return (
    <div className="h-12 shrink-0 border-t border-white/5 flex items-center justify-center gap-6 px-4">
      <div className="flex items-center gap-4">
        <button
          onClick={onSkipBack}
          className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-all"
        >
          <SkipBack className="w-5 h-5" />
        </button>
        <button
          onClick={onTogglePlay}
          className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>
        <button
          onClick={onSkipForward}
          className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-all"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
