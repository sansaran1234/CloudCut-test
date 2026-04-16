import { FileVideo } from 'lucide-react';

const API_URL = 'http://localhost:8081';

interface AssetThumbnailProps {
  assetId: string;
  name: string;
}

export const AssetThumbnail = ({ assetId, name }: AssetThumbnailProps) => {
  const videoSrc = `${API_URL}/assets/${assetId}/stream`;

  return (
    <div className="w-16 h-10 bg-white/5 rounded-md flex items-center justify-center overflow-hidden border border-white/5">
      <video
        src={videoSrc}
        className="w-full h-full object-cover"
        muted
        preload="metadata"
        onMouseEnter={e => {
          const video = e.target as HTMLVideoElement;
          video.currentTime = 0.1;
          video.play().catch(() => {});
        }}
        onMouseLeave={e => {
          const video = e.target as HTMLVideoElement;
          video.pause();
          video.currentTime = 0;
        }}
      />
    </div>
  );
};

interface AssetItemProps {
  asset: {
    id: string;
    name: string;
    duration_ms: number;
    status: string;
  };
  onDragStart: (asset: any) => void;
}

export const AssetItem = ({ asset, onDragStart }: AssetItemProps) => {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('application/json', JSON.stringify(asset));
        e.dataTransfer.effectAllowed = 'copy';
      }}
      className="group p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-white/10 transition-all cursor-grab active:cursor-grabbing"
    >
      <div className="flex items-center gap-3">
        <AssetThumbnail assetId={asset.id} name={asset.name} />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-white/80 truncate">{asset.name}</p>
          <p className="text-[10px] text-white/40">
            {asset.status === 'processing' ? 'Processing...' : `${(asset.duration_ms / 1000).toFixed(1)}s`}
          </p>
        </div>
      </div>
    </div>
  );
};