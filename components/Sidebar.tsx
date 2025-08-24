import React from 'react';
import { IconBookOpen, IconChatBubble, IconSparkles, IconHome } from './Icons';

interface SidebarProps {
  activeView: 'planner' | 'advisor';
  setActiveView: (view: 'planner' | 'advisor') => void;
  onNavigateHome: () => void;
  user: any; // Will be properly typed with AuthUser
  onSignOut: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, onNavigateHome, user, onSignOut }) => {
  
  const NavItem: React.FC<{
    view: 'planner' | 'advisor';
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    isActive: boolean;
  }> = ({ view, icon, label, onClick, isActive }) => {
    return (
      <button
        onClick={onClick}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 transform ${
          isActive
            ? 'bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] text-white shadow-lg scale-105'
            : 'text-gray-300 hover:bg-white/10 hover:text-white'
        }`}
        aria-current={isActive ? 'page' : undefined}
      >
        {icon}
        <span className="font-semibold">{label}</span>
      </button>
    );
  };

  return (
    <aside className="w-full md:w-64 bg-slate-900/40 backdrop-blur-lg text-white p-4 flex flex-col flex-shrink-0 no-print md:border-r md:border-white/20">
      <div className="flex items-center space-x-3 p-2 mb-6">
        <IconSparkles className="w-10 h-10 text-[#feb47b]" />
        <h1 className="text-xl font-bold text-white">
          AI Workshop
        </h1>
      </div>
      <nav className="flex flex-row md:flex-col space-x-2 md:space-x-0 md:space-y-2 flex-grow">
        <NavItem
          view="planner"
          icon={<IconBookOpen className="w-6 h-6" />}
          label="Δημιουργός Εργαστηρίων"
          onClick={() => setActiveView('planner')}
          isActive={activeView === 'planner'}
        />
        <NavItem
          view="advisor"
          icon={<IconChatBubble className="w-6 h-6" />}
          label="Σύμβουλος AI"
          onClick={() => setActiveView('advisor')}
          isActive={activeView === 'advisor'}
        />
      </nav>
      <div className="mt-auto space-y-2">
        {/* User Profile Section */}
        {user && (
          <div className="px-4 py-3 bg-white/5 rounded-lg border border-white/10">
            <div className="text-sm text-gray-300 mb-1">Συνδεδεμένος ως:</div>
            <div className="text-white font-medium text-sm truncate">
              {user.email?.split('@')[0] || 'Χρήστης'}
            </div>
          </div>
        )}
        
        <button
          onClick={onNavigateHome}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 text-gray-400 hover:bg-white/10 hover:text-white"
        >
          <IconHome className="w-6 h-6" />
          <span className="font-semibold">Αρχική Σελίδα</span>
        </button>
        
        {user && (
          <button
            onClick={onSignOut}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 text-red-400 hover:bg-red-500/10 hover:text-red-300"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
            </svg>
            <span className="font-semibold">Αποσύνδεση</span>
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;