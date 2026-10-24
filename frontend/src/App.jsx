import React, { useEffect } from 'react';
import { AppProvider, useApp } from './store/AppContext';

// Layouts & Views
import { GameShell } from './layouts/GameShell';
import { AuthView } from './views/AuthView';
import { LandingPageView } from './views/LandingPageView';
import { OnboardingView } from './views/OnboardingView';
import { HomeView } from './views/HomeView';

// Existing Views (to be connected)
import { AthleteDashboard } from './views/AthleteDashboard';
import { QuizView } from './views/QuizView';
import { ScenarioSimulatorView } from './views/ScenarioSimulatorView';
import { ScannerView } from './views/ScannerView';
import { SubstanceExplorerView } from './views/SubstanceExplorerView';
import { LearningMapView } from './views/LearningMapView';
import { LeaderboardView } from './views/LeaderboardView';
import { ProfileView } from './views/ProfileView';
import { CoachDashboard } from './views/CoachDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalPhoneFloatingWidget } from './components/ui/PhoneConnectModal';

const AppRouter = () => {
  const { currentView, user, isAuthLoading, showOnboarding, setCurrentView } = useApp();

  // Guard against unauthenticated direct access or back navigation to protected coach/admin views
  useEffect(() => {
    if (!user.isLoggedIn && !isAuthLoading && (currentView === 'coach_dash' || currentView === 'coach' || currentView === 'admin_dash' || currentView === 'admin')) {
      setCurrentView('landing', true);
    }
  }, [user.isLoggedIn, isAuthLoading, currentView, setCurrentView]);

  // Session verification on initial load
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-pc-off-white flex flex-col items-center justify-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-pc-orange flex items-center justify-center shadow-lg animate-pulse">
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-game-label">Loading PlayClean...</p>
      </div>
    );
  }

  // Guard 1: UNAUTHENTICATED
  if (!user.isLoggedIn) {
    if (currentView === 'login') {
      return <AuthView mode="login" />;
    }
    if (currentView === 'register') {
      return <AuthView mode="register" />;
    }
    if (currentView === 'auth') {
      return <AuthView mode="login" />;
    }
    return <LandingPageView />;
  }

  // Guard 2: AUTHENTICATED + ONBOARDING INCOMPLETE
  if (showOnboarding) {
    return <OnboardingView />;
  }

  // Guard 3: AUTHENTICATED + ONBOARDING COMPLETE
  // Role specific overrides (keeping original logic for coach/admin)
  if (user.role === 'coach') return <CoachDashboard />;
  if (user.role === 'admin') return <AdminDashboard />;

  // Main Athlete Game Shell
  return (
    <GameShell>
      {currentView === 'home' && <HomeView />}
      {currentView === 'journey' && <LearningMapView />}
      {currentView === 'scan' && <ScannerView />}
      {currentView === 'profile' && <ProfileView />}
      {currentView === 'leaderboard' && <LeaderboardView />}
      
      {/* Fallbacks for existing views */}
      {currentView === 'dashboard' && <HomeView />}
      {currentView === 'quiz' && <QuizView />}
      {currentView === 'games' && <ScenarioSimulatorView />}
      {currentView === 'substances' && <SubstanceExplorerView />}
      
      {/* Default to home if route is unknown or was 'landing'/'auth' */}
      {(currentView === 'landing' || currentView === 'auth' || currentView === 'login' || currentView === 'register') && <HomeView />}
    </GameShell>
  );
};

export function App() {
  return (
    <AppProvider>
      <ErrorBoundary>
        <AppRouter />
        <GlobalPhoneFloatingWidget />
      </ErrorBoundary>
    </AppProvider>
  );
}

export default App;
