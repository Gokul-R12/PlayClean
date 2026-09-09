import React from 'react';
import { AppProvider, useApp } from './store/AppContext';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { OnboardingModal } from './components/OnboardingModal';

import { LandingPageView } from './views/LandingPageView';
import { AuthView } from './views/AuthView';
import { AthleteDashboard } from './views/AthleteDashboard';
import { QuizView } from './views/QuizView';
import { ScenarioSimulatorView } from './views/ScenarioSimulatorView';
import { ScannerView } from './views/ScannerView';
import { SubstanceExplorerView } from './views/SubstanceExplorerView';
import { LearningMapView } from './views/LearningMapView';
import { LeaderboardView } from './views/LeaderboardView';
import { CoachDashboard } from './views/CoachDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { AiAssistantModal } from './components/AiAssistantModal';
import { ErrorBoundary } from './components/ErrorBoundary';

const AppShell = () => {
  const { currentView, user, goToLogin, isAuthLoading } = useApp();
  const [isAiModalOpen, setIsAiModalOpen] = React.useState(false);

  // Session verification on initial load
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-500/30 animate-pulse">
          <div className="w-6 h-6 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-400 font-outfit">Restoring PlayClean Session...</p>
      </div>
    );
  }

  // Step 1: Pre-login views (Landing Page or Auth Page)
  if (!user.isLoggedIn) {
    if (currentView === 'auth') {
      return <AuthView />;
    }
    // Default to Landing Page FIRST!
    return <LandingPageView onGetStarted={goToLogin} />;
  }

  // Step 2: Post-login application shell
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      <Navbar onOpenAiModal={() => setIsAiModalOpen(true)} />
      <main className="max-w-7xl mx-auto px-4 py-6 w-full flex-1">
        {user.role === 'coach' ? (
          <CoachDashboard />
        ) : user.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <>
            {currentView === 'dashboard' && <AthleteDashboard />}
            {currentView === 'quiz' && <QuizView />}
            {currentView === 'games' && <ScenarioSimulatorView />}
            {currentView === 'scan' && <ScannerView />}
            {currentView === 'substances' && <SubstanceExplorerView />}
            {currentView === 'learn' && <LearningMapView />}
            {currentView === 'profile' && <LeaderboardView />}
          </>
        )}
      </main>
      <BottomNav />
      <OnboardingModal />
      <AiAssistantModal isOpen={isAiModalOpen} onClose={() => setIsAiModalOpen(false)} />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <ErrorBoundary>
        <AppShell />
      </ErrorBoundary>
    </AppProvider>
  );
}

export default App;
