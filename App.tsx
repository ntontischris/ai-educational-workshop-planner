import React, { useState, useCallback, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import MainLayout from './components/MainLayout';
import WorkshopPlanner from './components/WorkshopPlanner';
import AdvisorChat from './components/AdvisorChat';
import AuthForm from './components/Auth/AuthForm';
import AuthGuard from './components/Auth/AuthGuard';
import { AuthService, type AuthUser } from './services/authService';

export type View = 'landing' | 'planner' | 'advisor';

function App() {
  const [activeView, setActiveView] = useState<View>('landing');
  const [user, setUser] = useState<AuthUser>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const navigateTo = useCallback((view: View) => {
    setActiveView(view);
    window.scrollTo(0, 0);
  }, []);

  const handleShowAuth = useCallback(() => {
    setShowAuth(true);
  }, []);

  const handleAuthSuccess = useCallback(() => {
    setShowAuth(false);
    // Redirect to planner after successful login
    setActiveView('planner');
  }, []);

  const handleAuthClose = useCallback(() => {
    setShowAuth(false);
  }, []);

  const handleSignOut = useCallback(async () => {
    await AuthService.signOut();
    setUser(null);
    setActiveView('landing');
  }, []);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      try {
        const currentUser = await AuthService.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error('Auth initialization failed:', error);
      } finally {
        setAuthLoading(false);
      }
    };

    initAuth();
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    const { data: { subscription } } = AuthService.onAuthStateChange((user) => {
      setUser(user);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const renderContent = () => {
    switch (activeView) {
      case 'planner':
        return (
          <AuthGuard 
            user={user} 
            fallback={<LandingPage onNavigate={navigateTo} onShowAuth={handleShowAuth} user={user} />}
          >
            <WorkshopPlanner />
          </AuthGuard>
        );
      case 'advisor':
        return (
          <AuthGuard 
            user={user} 
            fallback={<LandingPage onNavigate={navigateTo} onShowAuth={handleShowAuth} user={user} />}
          >
            <AdvisorChat user={user} />
          </AuthGuard>
        );
      default:
        return null;
    }
  };

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Φόρτωση...</div>
      </div>
    );
  }
  
  if (activeView === 'landing') {
    return (
      <>
        <LandingPage onNavigate={navigateTo} onShowAuth={handleShowAuth} user={user} />
        {showAuth && (
          <AuthForm onSuccess={handleAuthSuccess} onClose={handleAuthClose} />
        )}
      </>
    );
  }

  return (
    <>
      <MainLayout activeView={activeView} onNavigate={navigateTo} user={user} onSignOut={handleSignOut}>
        {renderContent()}
      </MainLayout>
      {showAuth && (
        <AuthForm onSuccess={handleAuthSuccess} onClose={handleAuthClose} />
      )}
    </>
  );
}

export default App;