import { useState } from 'react';
import { LandingPage } from './features/landing/LandingPage';
import { DashboardLayout } from './features/dashboard/DashboardLayout';

export function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard'>('landing');

  return (
    <div className="min-h-screen text-slate-900 bg-white selection:bg-brand-200 selection:text-brand-900">
      {currentView === 'landing' ? (
        <LandingPage onNavigateDashboard={() => setCurrentView('dashboard')} />
      ) : (
        <DashboardLayout onBackToLanding={() => setCurrentView('landing')} />
      )}
    </div>
  );
}

export default App;
