import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Disc } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-center px-4">
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-accent/20 blur-3xl rounded-full"></div>
        <Disc size={120} className="text-gray-800 relative z-10 animate-spin-slow" />
        <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-4xl font-bold text-white z-20">404</span>
      </div>
      
      <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">Seite nicht gefunden</h1>
      <p className="text-gray-400 max-w-md mb-8 text-lg">
        Ups! Die Episode oder Seite, die du suchst, wurde verschoben, gelöscht oder existiert gar nicht.
      </p>

      <Link 
        to="/" 
        className="bg-accent text-black font-bold py-3 px-8 rounded-full flex items-center gap-2 hover:scale-105 transition transform shadow-[0_0_20px_rgba(115,176,240,0.3)]"
      >
        <Home size={20} />
        Zurück zum Start
      </Link>
    </div>
  );
};