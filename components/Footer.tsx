import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="glass-morphism bg-slate-900/30 border-t border-white/10 mt-auto">
      <div className="container mx-auto px-6 py-8 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-[#ff7e5f] drop-shadow-sm" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.623L17.25 21.75l.352-1.127a3.375 3.375 0 00-2.296-3.126l-1.127-.352 1.127-.352a3.375 3.375 0 002.296-3.126L17.25 15l-.352 1.127a3.375 3.375 0 002.296 3.126l1.127.352-1.127.352a3.375 3.375 0 00-2.296 3.126z" />
            </svg>
            <p className="font-body text-gray-400 hover:text-gray-300 transition-colors duration-300">
              &copy; {new Date().getFullYear()} AI Workshop Weaver. All rights reserved.
            </p>
          </div>
          <div className="w-full max-w-md h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          <p className="font-body text-xs text-gray-500">
            Δημιουργήθηκε με ❤️ για την εκπαιδευτική κοινότητα
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;