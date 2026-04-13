import 'react';

declare module 'react-player' {
  interface ReactPlayerProps {
    url?: string | string[] | MediaStream;
    playing?: boolean;
    loop?: boolean;
    controls?: boolean;
    volume?: number;
    muted?: boolean;
    playbackRate?: number;
    width?: string | number;
    height?: string | number;
    style?: React.CSSProperties;
    progressInterval?: number;
    playsinline?: boolean;
    pip?: boolean;
    stopOnUnmount?: boolean;
    light?: boolean | string;
    wrapper?: React.ComponentType<React.HTMLAttributes<HTMLDivElement>>;
    preview?: React.ReactNode;
    playIcon?: React.ReactNode;
    pauseIcon?: React.ReactNode;
    loading?: React.ReactNode;
    config?: Record<string, unknown>;
    onReady?: (player: HTMLVideoElement) => void;
    onStart?: () => void;
    onPlay?: () => void;
    onPause?: () => void;
    onBuffer?: () => void;
    onBufferEnd?: () => void;
    onEnded?: () => void;
    onError?: (error: unknown, data?: unknown, hlsInstance?: unknown, hlsEvent?: unknown) => void;
    onDuration?: (duration: number) => void;
    onSeek?: (seconds: number) => void;
    onProgress?: (state: { played: number; playedSeconds: number; loaded: number; loadedSeconds: number }) => void;
    onClickPreview?: (event: React.MouseEvent) => void;
    onEnablePIP?: () => void;
    onDisablePIP?: () => void;
    ref?: React.Ref<ReactPlayerInstance>;
  }

  interface ReactPlayerInstance {
    seekTo: (seconds: number, type?: 'seconds' | 'fraction') => void;
    getCurrentTime: () => number;
    getSecondsPlayed: () => number;
    getLoaded: () => number;
    getSecondsLoaded: () => number;
    pause: () => void;
    play: () => void;
    volume: (volume: number) => void;
    mute: () => void;
    unmute: () => void;
  }

  const ReactPlayer: React.ForwardRefExoticComponent<ReactPlayerProps & React.RefAttributes<ReactPlayerInstance>>;
  export default ReactPlayer;
}