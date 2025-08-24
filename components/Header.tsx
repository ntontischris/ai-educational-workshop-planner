
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="glass-morphism-strong bg-slate-900/70 shadow-2xl sticky top-0 z-50">
      <div className="container mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-4">
            <div className="p-3 bg-gradient-to-br from-[#ff7e5f]/20 to-[#feb47b]/20 rounded-2xl backdrop-blur-sm border border-white/10">
              <svg className="w-8 h-8 text-[#ff7e5f] drop-shadow-lg" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.623L17.25 21.75l.352-1.127a3.375 3.375 0 00-2.296-3.126l-1.127-.352 1.127-.352a3.375 3.375 0 002.296-3.126L17.25 15l-.352 1.127a3.375 3.375 0 002.296 3.126l1.127.352-1.127.352a3.375 3.375 0 00-2.296 3.126z" />
              </svg>
            </div>
            <h1 className="font-display text-xl md:text-2xl text-white hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-[#ff7e5f] hover:to-[#feb47b] transition-all duration-300 cursor-pointer">
             AI Δημιουργός Εργαστηρίων
            </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;
