import React, { useState, useEffect } from 'react';
import type { View } from '../App';
import { IconBookOpen, IconChatBubble, IconSparkles, IconShare } from './Icons';
import Footer from './Footer';

interface LandingPageProps {
  onNavigate: (view: View) => void;
  onShowAuth: () => void;
  user: any; // Will be properly typed with AuthUser
}

const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onShowAuth, user }) => {
  const [scrollY, setScrollY] = useState(0);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);
    
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      {/* Header with Auth */}
      <header className="relative z-20 bg-slate-900/30 backdrop-blur-sm border-b border-white/10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <IconSparkles className="w-8 h-8 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400" />
            <span className="font-display text-xl text-white font-bold">AI Workshop Weaver</span>
          </div>
          
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-gray-300">Καλώς ήρθατε, {user.email?.split('@')[0]}</span>
              <button
                onClick={() => onNavigate('planner')}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-full hover:from-purple-700 hover:to-pink-700 transition-all duration-300"
              >
                Μετάβαση στην Εφαρμογή
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <button
                onClick={onShowAuth}
                className="text-gray-300 hover:text-white font-medium transition-colors duration-200"
              >
                Σύνδεση
              </button>
              <button
                onClick={onShowAuth}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-full hover:from-purple-700 hover:to-pink-700 transition-all duration-300"
              >
                Εγγραφή
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-grow">
        {/* Enhanced Hero Section */}
        <section className="relative text-center py-24 md:py-40 overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-tr from-purple-600/30 to-pink-600/30 rounded-full filter blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-blue-600/30 to-cyan-600/30 rounded-full filter blur-3xl animate-pulse animation-delay-2000"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-tr from-[#ff7e5f]/20 to-[#feb47b]/20 rounded-full filter blur-3xl animate-blob"></div>
                    <div className="absolute bottom-20 right-10 w-80 h-80 bg-gradient-to-tr from-[#6ed5d0]/20 to-[#3a8b87]/20 rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
                    <div className="absolute top-40 right-1/3 w-64 h-64 bg-gradient-to-tr from-[#ff8c94]/20 to-[#f46a73]/20 rounded-full filter blur-2xl animate-blob animation-delay-4000"></div>
                </div>
            </div>

            {/* Floating Particles */}
            <div className="absolute inset-0 overflow-hidden">
                {[...Array(20)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute animate-float"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 10}s`,
                            animationDuration: `${10 + Math.random() * 20}s`
                        }}
                    >
                        <div className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-30"></div>
                    </div>
                ))}
            </div>

            <div className="relative z-10 container mx-auto px-4">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600/20 to-pink-600/20 backdrop-blur-sm rounded-full border border-purple-500/30 mb-8">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <span className="text-sm font-medium text-gray-300">Νέα AI Δυνατότητες Διαθέσιμες</span>
                </div>

                <div className="flex items-center justify-center space-x-4 mb-10">
                   <IconSparkles className="w-16 h-16 text-transparent bg-clip-text bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] animate-pulse drop-shadow-lg" />
                   <h1 className="font-display text-4xl md:text-6xl text-white tracking-tight">AI Workshop Weaver</h1>
                </div>
                
                <h2 className="font-display text-5xl md:text-7xl lg:text-8xl text-white mb-6 drop-shadow-2xl leading-[0.9]">
                    Πλάσε Κόσμους Μάθησης
                </h2>
                <h3 className="font-display text-5xl md:text-7xl lg:text-8xl text-transparent bg-clip-text bg-gradient-to-r from-[#ff7e5f] via-[#feb47b] to-[#ff7e5f] bg-300% animate-gradient mb-12 drop-shadow-md leading-[0.9]">
                    με τη Δύναμη της AI
                </h3>
                
                <p className="font-body max-w-3xl mx-auto text-xl text-gray-300 font-medium drop-shadow-sm mb-12 leading-relaxed">
                    Μετατρέψτε τις ιδέες σας σε ολοκληρωμένα εκπαιδευτικά εργαστήρια σε λίγα λεπτά. 
                    Δημιουργήστε μαθήματα, λάβετε εξατομικευμένες συμβουλές και ετοιμάστε επαγγελματικό προωθητικό υλικό.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                    <button
                        onClick={() => user ? onNavigate('planner') : onShowAuth()}
                        className="group relative px-8 py-4 bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] text-white font-bold text-lg rounded-full overflow-hidden shadow-2xl transform transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(255,126,95,0.5)]"
                    >
                        <span className="relative z-10">{user ? 'Δημιουργήστε Εργαστήριο' : 'Ξεκινήστε Δωρεάν'}</span>
                        <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                    </button>
                    <button
                        onClick={() => user ? onNavigate('advisor') : onShowAuth()}
                        className="px-8 py-4 bg-transparent border-2 border-white/30 text-white font-semibold text-lg rounded-full hover:bg-white/10 hover:border-white/50 transition-all duration-300"
                    >
                        {user ? 'AI Σύμβουλος' : 'Δείτε Demo'}
                    </button>
                </div>

                {/* Trust Indicators */}
                <div className="flex flex-wrap justify-center items-center gap-8 text-gray-400">
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                        <span className="font-semibold">4.9/5</span>
                        <span className="text-sm">(2,847 αξιολογήσεις)</span>
                    </div>
                    <div className="text-sm">
                        <span className="font-semibold">50,000+</span> Εκπαιδευτικοί
                    </div>
                    <div className="text-sm">
                        <span className="font-semibold">1M+</span> Μαθήματα Δημιουργήθηκαν
                    </div>
                </div>
            </div>
        </section>

        {/* Statistics Section */}
        <section className="py-20 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/10 to-transparent"></div>
            <div className="container mx-auto px-4 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    <StatCard number="95%" label="Εξοικονόμηση Χρόνου" />
                    <StatCard number="3x" label="Ταχύτερη Προετοιμασία" />
                    <StatCard number="24/7" label="AI Υποστήριξη" />
                    <StatCard number="100+" label="Πρότυπα Μαθημάτων" />
                </div>
            </div>
        </section>

        {/* Enhanced Features Section */}
        <section className="py-24 relative">
            <div className="container mx-auto px-4 text-center">
                <span className="font-body text-sm font-semibold text-purple-400 uppercase tracking-wider">Δυνατότητες</span>
                <h2 className="font-display text-4xl md:text-6xl text-white mb-6 mt-2">
                    Όλα τα Εργαλεία που Χρειάζεστε
                </h2>
                <p className="font-body text-gray-400 max-w-3xl mx-auto mb-16 text-lg">
                    Μια ολοκληρωμένη πλατφόρμα σχεδιασμένη για να κάνει τη ζωή των εκπαιδευτικών πιο εύκολη και πιο δημιουργική.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard 
                        icon={<IconBookOpen className="h-12 w-12" />}
                        title="Δυναμικός Σχεδιασμός"
                        description="AI-powered δημιουργία πλήρων σχεδίων μαθημάτων με δραστηριότητες, στόχους και αξιολόγηση."
                        gradient="from-purple-500 to-pink-500"
                        onClick={() => onNavigate('planner')}
                    />
                    <FeatureCard 
                        icon={<IconChatBubble className="h-12 w-12" />}
                        title="Έξυπνος Σύμβουλος"
                        description="24/7 AI βοηθός για άμεσες απαντήσεις, ιδέες και παιδαγωγική καθοδήγηση."
                        gradient="from-blue-500 to-cyan-500"
                        onClick={() => onNavigate('advisor')}
                    />
                    <FeatureCard 
                        icon={<IconShare className="h-12 w-12" />}
                        title="Marketing Suite"
                        description="Αυτόματη δημιουργία newsletters, social posts και προωθητικού υλικού."
                        gradient="from-orange-500 to-yellow-500"
                        onClick={() => onNavigate('planner')}
                    />
                </div>

                {/* Additional Features Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
                    <MiniFeature icon="🎯" title="Στοχευμένα Μαθήματα" />
                    <MiniFeature icon="📊" title="Analytics & Insights" />
                    <MiniFeature icon="🎨" title="Δημιουργικές Ιδέες" />
                    <MiniFeature icon="🔄" title="Συνεχείς Ενημερώσεις" />
                    <MiniFeature icon="📱" title="Mobile Friendly" />
                    <MiniFeature icon="🌍" title="Πολυγλωσσική Υποστήριξη" />
                    <MiniFeature icon="🔒" title="Ασφάλεια Δεδομένων" />
                    <MiniFeature icon="⚡" title="Άμεση Δημιουργία" />
                </div>
            </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-24 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-900/20 via-transparent to-purple-900/20"></div>
            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center mb-16">
                    <span className="font-body text-sm font-semibold text-purple-400 uppercase tracking-wider">Μαρτυρίες</span>
                    <h2 className="font-display text-4xl md:text-6xl text-white mt-2 mb-6">
                        Τι Λένε οι Εκπαιδευτικοί
                    </h2>
                </div>
                
                <div className="max-w-4xl mx-auto">
                    <div className="relative">
                        {testimonials.map((testimonial, index) => (
                            <div
                                key={index}
                                className={`transition-all duration-500 ${
                                    index === activeTestimonial 
                                        ? 'opacity-100 translate-y-0' 
                                        : 'opacity-0 translate-y-4 absolute inset-0'
                                }`}
                            >
                                <TestimonialCard {...testimonial} />
                            </div>
                        ))}
                    </div>
                    
                    {/* Testimonial Indicators */}
                    <div className="flex justify-center gap-2 mt-8">
                        {testimonials.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setActiveTestimonial(index)}
                                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                    index === activeTestimonial 
                                        ? 'w-8 bg-gradient-to-r from-purple-500 to-pink-500' 
                                        : 'bg-gray-600'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>

        {/* Pricing/CTA Section */}
        <section className="py-24 relative">
            <div className="container mx-auto px-4">
                <div className="max-w-4xl mx-auto bg-gradient-to-r from-purple-900/50 via-pink-900/50 to-purple-900/50 backdrop-blur-xl rounded-3xl p-12 border border-purple-500/20 shadow-2xl">
                    <div className="text-center">
                        <h2 className="font-display text-4xl md:text-6xl text-white mb-6">
                            Ξεκινήστε Δωρεάν Σήμερα
                        </h2>
                        <p className="font-body text-xl text-gray-300 mb-8">
                            Δοκιμάστε όλες τις δυνατότητες χωρίς πιστωτική κάρτα
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-8">
                            <div className="flex items-center gap-3">
                                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                <span className="text-gray-300">Απεριόριστα Μαθήματα</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                <span className="text-gray-300">AI Σύμβουλος 24/7</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                <span className="text-gray-300">Export & Sharing</span>
                            </div>
                        </div>
                        
                        <button
                            onClick={() => user ? onNavigate('planner') : onShowAuth()}
                            className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-xl rounded-full hover:from-purple-700 hover:to-pink-700 transform transition-all duration-300 hover:scale-105 shadow-[0_0_50px_rgba(168,85,247,0.5)]"
                        >
                            <span>{user ? 'Δημιουργήστε το Επόμενο σας Μάθημα' : 'Δημιουργήστε το Πρώτο σας Μάθημα'}</span>
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </section>

        <style>{`
            @keyframes blob {
                0% { transform: translate(0px, 0px) scale(1); }
                33% { transform: translate(30px, -50px) scale(1.1); }
                66% { transform: translate(-20px, 20px) scale(0.9); }
                100% { transform: translate(0px, 0px) scale(1); }
            }
            @keyframes float {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-20px); }
            }
            @keyframes gradient {
                0% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
                100% { background-position: 0% 50%; }
            }
            .animate-blob {
                animation: blob 7s infinite;
            }
            .animate-float {
                animation: float 15s infinite ease-in-out;
            }
            .animate-gradient {
                animation: gradient 3s ease infinite;
            }
            .animation-delay-2000 { animation-delay: 2s; }
            .animation-delay-4000 { animation-delay: 4s; }
            .bg-300\% { background-size: 300%; }
        `}</style>
      </main>
      <Footer />
    </div>
  );
};

const StatCard: React.FC<{number: string, label: string}> = ({ number, label }) => (
    <div className="text-center group p-6 rounded-2xl bg-slate-900/30 backdrop-blur-sm border border-white/5 hover:border-purple-500/30 transition-all duration-500 hover:-translate-y-1">
        <div className="font-display text-4xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-br from-purple-400 via-pink-400 to-purple-500 mb-3 group-hover:scale-110 transition-transform duration-500 drop-shadow-lg">
            {number}
        </div>
        <div className="font-body text-gray-400 text-sm font-medium group-hover:text-gray-300 transition-colors duration-300">{label}</div>
    </div>
);

const FeatureCard: React.FC<{
    icon: React.ReactNode, 
    title: string, 
    description: string, 
    gradient: string,
    onClick: () => void
}> = ({ icon, title, description, gradient, onClick }) => (
    <div className="group relative">
        {/* Enhanced glow effect */}
        <div className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-20 blur-2xl transition-all duration-700 -z-10 rounded-3xl scale-105`}></div>
        
        {/* Main card */}
        <div className="relative bg-slate-900/60 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 hover:border-white/20 transform transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_30px_60px_-12px_rgba(0,0,0,0.4)] cursor-pointer overflow-hidden"
             onClick={onClick}>
            
            {/* Card background pattern */}
            <div className="absolute inset-0 opacity-5 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:24px_24px]"></div>
            
            {/* Icon container with enhanced styling */}
            <div className={`relative inline-flex p-4 rounded-2xl bg-gradient-to-br ${gradient} bg-opacity-15 mb-6 shadow-lg`}>
                <div className={`text-transparent bg-clip-text bg-gradient-to-br ${gradient} drop-shadow-sm`}>
                    {icon}
                </div>
            </div>
            
            <h3 className="font-heading text-2xl text-white mb-4 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-200 transition-all duration-300">{title}</h3>
            <p className="font-body text-gray-400 mb-6 leading-relaxed group-hover:text-gray-300 transition-colors duration-300">{description}</p>
            
            {/* Enhanced CTA button */}
            <div className={`inline-flex items-center gap-2 text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r ${gradient} group-hover:gap-3 transition-all duration-300`}>
                <span>Μάθετε Περισσότερα</span>
                <svg className="w-4 h-4 opacity-70 group-hover:opacity-100 transform group-hover:translate-x-1 transition-all duration-300" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </div>
        </div>
    </div>
);

const MiniFeature: React.FC<{icon: string, title: string}> = ({ icon, title }) => (
    <div className="group flex flex-col items-center gap-4 p-6 bg-slate-900/40 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-white/15 transition-all duration-500 hover:-translate-y-2 hover:shadow-lg cursor-pointer">
        <div className="text-4xl group-hover:scale-110 transition-transform duration-300 filter group-hover:drop-shadow-lg">{icon}</div>
        <span className="font-body text-sm font-medium text-gray-300 group-hover:text-white transition-colors duration-300 text-center">{title}</span>
    </div>
);

const testimonials = [
    {
        name: "Μαρία Παπαδοπούλου",
        role: "Δασκάλα Δημοτικού",
        content: "Το AI Workshop Weaver άλλαξε τον τρόπο που προετοιμάζω τα μαθήματά μου. Εξοικονομώ 5+ ώρες την εβδομάδα!",
        avatar: "👩‍🏫",
        rating: 5
    },
    {
        name: "Γιάννης Αθανασίου",
        role: "Καθηγητής Πληροφορικής",
        content: "Εξαιρετικό εργαλείο! Οι προτάσεις του AI είναι πάντα στο στόχο και με βοηθούν να δημιουργώ πιο engaging μαθήματα.",
        avatar: "👨‍💻",
        rating: 5
    },
    {
        name: "Ελένη Νικολάου",
        role: "Εκπαιδεύτρια STEM",
        content: "Η δυνατότητα δημιουργίας προωθητικού υλικού είναι game-changer. Τα workshops μου έχουν 3x περισσότερες εγγραφές!",
        avatar: "👩‍🔬",
        rating: 5
    }
];

const TestimonialCard: React.FC<{
    name: string,
    role: string,
    content: string,
    avatar: string,
    rating: number
}> = ({ name, role, content, avatar, rating }) => (
    <div className="relative bg-slate-900/60 backdrop-blur-2xl rounded-3xl p-8 border border-purple-500/20 shadow-2xl overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-full -translate-y-16 translate-x-16"></div>
        
        <div className="relative flex items-start gap-6">
            <div className="flex-shrink-0">
                <div className="text-6xl p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl backdrop-blur-sm border border-white/10">{avatar}</div>
            </div>
            <div className="flex-1">
                <div className="flex gap-1 mb-6">
                    {[...Array(rating)].map((_, i) => (
                        <svg key={i} className="w-5 h-5 text-yellow-400 drop-shadow-sm" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                    ))}
                </div>
                <p className="font-body text-lg text-gray-200 mb-6 italic leading-relaxed">"{content}"</p>
                <div>
                    <div className="font-heading text-white text-lg">{name}</div>
                    <div className="font-body text-sm text-purple-300 font-medium">{role}</div>
                </div>
            </div>
        </div>
    </div>
);

export default LandingPage;