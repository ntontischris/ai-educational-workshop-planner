import React from 'react';

const Hero: React.FC = () => {
  return (
    <section className="relative text-center mb-10 md:mb-12 py-16 md:py-20 overflow-hidden rounded-3xl bg-black/20 backdrop-blur-lg border border-white/20 shadow-2xl">
        <div className="absolute top-0 left-0 w-full h-full opacity-60 mix-blend-soft-light">
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-gradient-to-tr from-[#ff7e5f] to-[#feb47b] rounded-full filter blur-3xl animate-blob"></div>
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-to-tr from-[#6ed5d0] to-[#3a8b87] rounded-full filter blur-3xl animate-blob animation-delay-2000"></div>
             <div className="absolute top-10 left-1/4 w-72 h-72 bg-gradient-to-tr from-[#ff8c94] to-[#f46a73] rounded-full filter blur-2xl animate-blob animation-delay-4000"></div>
        </div>
      <div className="relative z-10">
        <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-3 drop-shadow-lg">
          Πλάσε Κόσμους Μάθησης
        </h1>
        <h2 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#ff7e5f] to-[#feb47b] mb-4 drop-shadow-md">
          με τη Δύναμη της AI
        </h2>
        <p className="max-w-3xl mx-auto text-lg text-gray-300 font-medium drop-shadow-sm">
          Εισάγετε το θέμα του εργαστηρίου, την ηλικιακή ομάδα και τον αριθμό των μαθημάτων, και η τεχνητή νοημοσύνη θα υφάνει ένα πλήρες, δομημένο πρόγραμμα διδασκαλία για εσάς.
        </p>
      </div>
       <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </section>
  );
};

export default Hero;