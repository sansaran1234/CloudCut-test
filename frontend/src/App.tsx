import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { AssetLibrary } from './components/AssetLibrary';
import { VideoPreview } from './components/VideoPreview';
import { Timeline } from './components/Timeline';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './components/ui/resizable';
import { InspectorPanel } from './components/InspectorPanel';
import { AuthPage } from './components/AuthPage';
import { authService } from './services/auth';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());

  useEffect(() => {
    // Optional: check token validity here
  }, []);

  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex-1 min-h-0 overflow-hidden">
        <ResizablePanelGroup direction="vertical">
          <ResizablePanel defaultSize={72} minSize={40} className="min-h-0">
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
          </ResizablePanel>
          <ResizableHandle withHandle className='h-2' />
          <ResizablePanel defaultSize={28} minSize={18} maxSize={60} className="min-h-0">
            <Timeline />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}

export default App;
