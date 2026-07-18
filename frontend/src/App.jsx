import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import StatusBar from './components/StatusBar';

// Pages
import Copilot from './pages/Copilot';
import Ingest from './pages/Ingest';
import Maintenance from './pages/Maintenance';
import Compliance from './pages/Compliance';
import Lessons from './pages/Lessons';

function App() {
  return (
    <BrowserRouter>
      {/* Dynamic Background Orbs */}
      <div className="bg-orb-1"></div>
      <div className="bg-orb-2"></div>
      <div className="bg-orb-3"></div>

      <div className="flex h-screen w-full bg-transparent overflow-hidden relative z-10 text-textMain font-sans">
        <Sidebar />
        
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <StatusBar />
          
          <main className="flex-1 overflow-auto p-4 md:p-8 lg:p-12 relative bg-background">
            <div className="relative z-10 h-full max-w-6xl mx-auto">
              <Routes>
                <Route path="/" element={<Navigate to="/copilot" replace />} />
                <Route path="/copilot" element={<Copilot />} />
                <Route path="/ingest" element={<Ingest />} />
                <Route path="/maintenance" element={<Maintenance />} />
                <Route path="/compliance" element={<Compliance />} />
                <Route path="/lessons" element={<Lessons />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
