import { create } from 'zustand';

interface Asset {
  id: string;
  name: string;
  file_path: string;
  duration_ms: number;
  thumbnail?: string;
  status: 'processing' | 'ready' | 'error';
}

interface Clip {
  id: string;
  asset_id: string;
  project_id: string;
  track_position_ms: number;
  in_point_ms: number;
  out_point_ms: number;
  name: string;
}

interface ProjectState {
  projectId: string | null;
  projectName: string;
  assets: Asset[];
  clips: Clip[];
  currentTimeMs: number;
  totalDurationMs: number;
  isPlaying: boolean;
  
  // Actions
  loadProject: (projectId: string, projectName?: string, assets?: any[], clips?: any[]) => Promise<void>;
  addAsset: (asset: Asset) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  addClipFromAsset: (asset: Asset, trackPositionMs: number) => void;
  removeClip: (clipId: string) => void;
  moveClip: (clipId: string, newPositionMs: number) => void;
  setCurrentTime: (timeMs: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  tick: (dt: number) => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  projectId: null,
  projectName: 'Untitled Project',
  assets: [],
  clips: [],
  currentTimeMs: 0,
  totalDurationMs: 60000, // 1 minute default
  isPlaying: false,

  loadProject: async (projectId: string, projectName?: string, assets?: any[], clips?: any[]) => {
    set({
      projectId,
      projectName: projectName || 'Untitled Project',
      assets: assets || [],
      clips: clips || [],
    });
  },

  addAsset: (asset) => set((state) => ({ assets: [...state.assets, asset] })),

  updateAsset: (id, updates) => set((state) => ({
    assets: state.assets.map((a) => (a.id === id ? { ...a, ...updates } : a)),
  })),

  addClipFromAsset: (asset, trackPositionMs) => set((state) => {
    const newClip: Clip = {
      id: Math.random().toString(36).substr(2, 9),
      asset_id: asset.id,
      project_id: state.projectId || '',
      track_position_ms: trackPositionMs,
      in_point_ms: 0,
      out_point_ms: asset.duration_ms,
      name: asset.name,
    };
    return { clips: [...state.clips, newClip] };
  }),

  removeClip: (clipId) => set((state) => ({
    clips: state.clips.filter((c) => c.id !== clipId)
  })),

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
}));
