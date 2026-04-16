import { useRef, useEffect, useState } from 'react';
import { Maximize2, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { useProjectStore } from '../state/projectStore';
import { assetService } from '../services/assets';
import { Button } from '@/components/ui/button';

export const VideoPreview = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isPlaying = useProjectStore((state) => state.isPlaying);
  const setIsPlaying = useProjectStore((state) => state.setIsPlaying);
  const currentTimeMs = useProjectStore((state) => state.currentTimeMs);
  const setCurrentTime = useProjectStore((state) => state.setCurrentTime);
  const clipState = useProjectStore((state) => state.clips);
  const assets = useProjectStore((state) => state.assets);

  const firstClip = clipState[0];
  const currentAsset = firstClip ? assets.find((a) => a.id === firstClip.asset_id) : null;
  const [videoSrc, setVideoSrc] = useState('');

  useEffect(() => {
    if (!currentAsset?.id) return;
    assetService.getStreamingUrl(currentAsset.id)
      .then((url) => {
        console.log('[VideoPreview] streaming URL:', url);
        setVideoSrc(url);
      })
      .catch(console.error);
  }, [currentAsset?.id]);

  useEffect(() => {
    if (!videoRef.current || !firstClip || !videoSrc) return;
    const seekTime = (currentTimeMs - firstClip.track_position_ms + firstClip.in_point_ms) / 1000;
    if (seekTime >= 0 && seekTime !== videoRef.current.currentTime) {
      videoRef.current.currentTime = seekTime;
    }
  }, [currentTimeMs, firstClip, videoSrc]);

  const handleTimeUpdate = () => {
    if (!videoRef.current || !firstClip || !isPlaying) return;
    const newTimeMs = firstClip.track_position_ms + videoRef.current.currentTime * 1000;
    const clipDuration = firstClip.out_point_ms - firstClip.in_point_ms;
    const clipEnd = firstClip.track_position_ms + clipDuration;
    if (newTimeMs >= clipEnd) {
      setIsPlaying(false);
    } else {
      setCurrentTime(newTimeMs);
    }
  };

  const handlePlayPause = () => {
    console.log('[VideoPreview] play clicked, isPlaying:', isPlaying, 'videoRef:', videoRef.current);
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch((e) => console.log('[VideoPreview] play error:', e));
      }
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <main className="flex-1 min-h-0 h-full flex flex-col bg-bg-deep relative">
      <div className="flex-1 min-h-0 p-4">
        <div className="w-full h-full min-h-0 bg-white/[0.03] backdrop-blur-xl border border-white/5 rounded-2xl shadow-3xl overflow-hidden relative group">
          {videoSrc ? (
            <video
              ref={videoRef}
              src={videoSrc}
              className="absolute inset-0 w-full h-full object-contain"
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              playsInline
              controls
            />
          ) : (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="text-center space-y-2 opacity-50 group-hover:opacity-100 transition-opacity">
                <Play className="w-12 h-12 text-white mx-auto" />
                <p className="text-sm font-medium text-white/40">Preview Screen</p>
              </div>
            </div>
          )}

          {/* Player controls Overlay */}
          {/* <div className={`absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent transition-opacity ${videoSrc ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button onClick={handlePlayPause} className="text-white hover:text-brand-primary transition-colors">
                  {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
                </Button>
                <div className="flex items-center gap-2">
                   <SkipBack
                    className="w-4 h-4 text-white/60 hover:text-white cursor-pointer"
                    onClick={() => setCurrentTime(Math.max(0, currentTimeMs - 5000))}
                   />
                   <SkipForward
                    className="w-4 h-4 text-white/60 hover:text-white cursor-pointer"
                    onClick={() => setCurrentTime(currentTimeMs + 5000)}
                   />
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
          </div> */}
        </div>
      </div>
    </main>
  );
};