import { Header } from './components/Header';
import { AssetLibrary } from './components/AssetLibrary';
import { VideoPreview } from './components/VideoPreview';
import { Timeline } from './components/Timeline';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './components/ui/resizable';
import { InspectorPanel } from './components/InspectorPanel';

function App() {
  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex-1 min-h-0 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel defaultSize={20} minSize={16} maxSize={35}>
            <AssetLibrary />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={60} minSize={40}>
            <VideoPreview />
          </ResizablePanel>
          <ResizableHandle withHandle />
          <ResizablePanel defaultSize={20} minSize={16} maxSize={35}>
            <InspectorPanel />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
      <Timeline />
    </div>
  );
}

export default App;
