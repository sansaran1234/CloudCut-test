import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';

type PlaybackControlsBarProps = {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSkipBack?: () => void;
  onSkipForward?: () => void;
  variant?: 'bar' | 'toolbar';
  className?: string;
};

export const PlaybackControlsBar = ({
  isPlaying,
  onTogglePlay,
  onSkipBack,
  onSkipForward,
  variant = 'bar',
  className,
}: PlaybackControlsBarProps) => {
  const containerClassName =
    variant === 'toolbar'
      ? `flex items-center justify-center gap-4 ${className ?? ''}`
      : `h-12 shrink-0 border-t border-white/5 flex items-center justify-center gap-6 px-4 ${className ?? ''}`;

  return (
    <div className={containerClassName}>
      <div className="flex items-center gap-4">
        <Button
          onClick={onSkipBack}
          className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-all"
        >
          <SkipBack className="w-5 h-5" />
        </Button>
        <Button
          onClick={onTogglePlay}
          className={
            variant === 'toolbar'
              ? 'w-8 h-8 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl'
              : 'w-10 h-10 bg-white text-black rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl'
          }
        >
          {isPlaying ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current" />
          )}
        </Button>
        <Button
          onClick={onSkipForward}
          className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-all"
        >
          <SkipForward className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
};
