import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { IncidentProvider } from './context/IncidentContext';
import { Navbar } from './components/common/Navbar';
import { NotificationToast } from './components/common/NotificationToast';

import { CommandCenterPage } from './pages/CommandCenterPage';
import { LiveHazardMapPage } from './pages/LiveHazardMapPage';
import { ReportEmergencyPage } from './pages/ReportEmergencyPage';
import { IncidentIntelligencePage } from './pages/IncidentIntelligencePage';
import { SafeRouteExplorerPage } from './pages/SafeRouteExplorerPage';
import { AlertCentrePage } from './pages/AlertCentrePage';
import { AnalyticsPage } from './pages/AnalyticsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <IncidentProvider>
        <Router>
          <div className="min-h-screen bg-[#F4F7FB] flex flex-col antialiased">
            {/* Global Sticky Top Navigation Bar */}
            <Navbar />

            {/* Main Application Router Content Area */}
            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-12">
              <Routes>
                <Route path="/" element={<CommandCenterPage />} />
                <Route path="/map" element={<LiveHazardMapPage />} />
                <Route path="/report" element={<ReportEmergencyPage />} />
                <Route path="/intelligence" element={<IncidentIntelligencePage />} />
                <Route path="/routes" element={<SafeRouteExplorerPage />} />
                <Route path="/alerts" element={<AlertCentrePage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Footer */}
            <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 text-xs mt-auto">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-white tracking-wider">DRISHTI</span>
                  <span>• AI Urban Flood Intelligence Platform</span>
                  <span className="text-cyan-400 font-mono text-[11px]">[IIT Bombay Hackathon]</span>
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  AWS Architecture Prototype • ap-south-1 (Mumbai) • All incidents tagged as demonstration data
                </div>
              </div>
            </footer>

            {/* Global Notification Toast */}
            <NotificationToast />
          </div>
        </Router>
      </IncidentProvider>
    </QueryClientProvider>
  );
};

export default App;
