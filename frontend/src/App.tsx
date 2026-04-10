import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { AssetLibrary } from './components/AssetLibrary';
import { VideoPreview } from './components/VideoPreview';
import { Timeline } from './components/Timeline';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './components/ui/resizable';
import { InspectorPanel } from './components/InspectorPanel';
import { LoginPage } from './components/LoginPage';
import { SignupPage } from './components/SignupPage';
import { useAuthStore } from './state/authStore';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

function App() {
  const logout = useAuthStore((state) => state.logout);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        
        <Route path="/" element={
          <ProtectedRoute>
            <div className="flex flex-col h-screen">
              <Header onLogout={logout} />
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
          </ProtectedRoute>
        } />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
