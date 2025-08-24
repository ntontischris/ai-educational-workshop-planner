import React from 'react';
import type { View } from '../App';
import Sidebar from './Sidebar';
import Footer from './Footer';

interface MainLayoutProps {
  children: React.ReactNode;
  activeView: 'planner' | 'advisor';
  onNavigate: (view: View) => void;
  user: any; // Will be properly typed with AuthUser
  onSignOut: () => void;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children, activeView, onNavigate, user, onSignOut }) => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row text-gray-200 bg-transparent">
      <Sidebar 
        activeView={activeView} 
        setActiveView={(view) => onNavigate(view)} 
        onNavigateHome={() => onNavigate('landing')}
        user={user}
        onSignOut={onSignOut}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          {children}
        </main>
        <div className="no-print">
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default MainLayout;
