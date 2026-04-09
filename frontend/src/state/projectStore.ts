import { create } from 'zustand';

interface Asset {
  id: string;
  name: string;
  file_path: string;
  duration_ms: number;
  thumbnail?: string;
}

interface Clip {
  id: string;
  asset_id: string;
  track_position_ms: number;
  in_point_ms: number;
  out_point_ms: number;
  name: string;
}

interface ProjectState {
  assets: Asset[];
  clips: Clip[];
  currentTimeMs: number;
  totalDurationMs: number;
  isPlaying: boolean;
  
  // Actions
  setAssets: (assets: Asset[]) => void;
  addClip: (clip: Clip) => void;
  moveClip: (clipId: string, newPositionMs: number) => void;
  setCurrentTime: (timeMs: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  tick: (dt: number) => void;
  addClipFromAsset: (asset: Asset, trackPositionMs: number) => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  assets: [
    { id: '1', name: 'Intro.mp4', file_path: '', duration_ms: 10000 },
    { id: '2', name: 'Cooking_Vlog.mp4', file_path: '', duration_ms: 30000 },
    { id: '3', name: 'Outro.mp4', file_path: '', duration_ms: 5000 },
  ],
  clips: [],
  currentTimeMs: 0,
  totalDurationMs: 60000, // 1 minute default
  isPlaying: false,

  setAssets: (assets) => set({ assets }),
  addClip: (clip) => set((state) => ({ clips: [...state.clips, clip] })),
  moveClip: (clipId, newPositionMs) => set((state) => ({
    clips: state.clips.map((c) => c.id === clipId ? { ...c, track_position_ms: newPositionMs } : c)
  })),
  setCurrentTime: (timeMs) => set({ currentTimeMs: Math.max(0, Math.min(600000, timeMs)) }), // max 10 mins for now
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  tick: (dt) => set((state) => {
    if (!state.isPlaying) return state;
    const newTime = state.currentTimeMs + dt;
    if (newTime >= state.totalDurationMs) {
      return { currentTimeMs: state.totalDurationMs, isPlaying: false };
    }
    return { currentTimeMs: newTime };
  }),
  addClipFromAsset: (asset, trackPositionMs) => set((state) => {
    const newClip: Clip = {
      id: Math.random().toString(36).substr(2, 9),
      asset_id: asset.id,
      track_position_ms: trackPositionMs,
      in_point_ms: 0,
      out_point_ms: asset.duration_ms,
      name: asset.name,
    };
    return { clips: [...state.clips, newClip] };
  }),
}));
