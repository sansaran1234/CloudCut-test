import { Header } from './components/Header';
import { AssetLibrary } from './components/AssetLibrary';
import { VideoPreview } from './components/VideoPreview';
import { Timeline } from './components/Timeline';

function App() {
  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <AssetLibrary />
        <VideoPreview />
      </div>
      <Timeline />
    </div>
  );
}

export default App;
