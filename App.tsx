import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  Play, Pause, Menu, X, Instagram, Music, Rss, Mic2, 
  Mail, MapPin, Shield, CheckCircle, Trash2, PlusCircle, 
  LogOut, LayoutDashboard, Copy, SkipBack, SkipForward, Volume2, VolumeX,
  ExternalLink, Loader2, Download, Share2, Upload, FileAudio, Image as ImageIcon,
  Edit, BarChart3, Users, Save, AlertCircle, RefreshCw, FileWarning, ArrowLeft
} from 'lucide-react';
import { Episode, Artist, FaqItem, UserRole, UploadFile } from './types';
import { INITIAL_EPISODES, ARTISTS as INITIAL_ARTISTS, FAQS, IMAGES } from './constants';

// --- COMPONENTS ---

// 1. Navigation
const Navbar = ({ isAdmin }: { isAdmin: boolean }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Startseite', path: '/' },
    { name: 'Artists', path: '/artists' },
    { name: 'FAQ', path: '/faq' },
    { name: 'Kontakt', path: '/kontakt' },
  ];

  if (isAdmin) {
    navLinks.length = 0; // Clear links for admin
    navLinks.push({ name: 'Dashboard', path: '/admin/dashboard' });
  }

  return (
    <nav 
      className={`fixed w-full z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-brand-dark/90 backdrop-blur-xl shadow-lg border-b border-white/5' 
          : 'bg-brand-dark/60 backdrop-blur-md border-b border-transparent shadow-none'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex-shrink-0 cursor-pointer group">
            <Link to="/">
               <div className="text-2xl font-black tracking-tighter text-white italic transition-transform group-hover:scale-105">
                SOUND<span className="text-brand-accent">4</span>FRIENDS
               </div>
            </Link>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`relative px-3 py-2 text-sm font-bold uppercase tracking-wide transition-all duration-300 group ${
                    location.pathname === link.path
                      ? 'text-brand-accent'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {link.name}
                  <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-brand-accent transform origin-left transition-transform duration-300 ${location.pathname === link.path ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
                </Link>
              ))}
              {/* Login removed from Header as requested */}
            </div>
          </div>
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-white/10 focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-brand-card border-b border-gray-800 animate-fade-in-up shadow-xl">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-4 rounded-md text-base font-black uppercase tracking-wider ${
                    location.pathname === link.path
                      ? 'text-brand-accent bg-white/5'
                      : 'text-gray-300 hover:text-white hover:bg-white/5'
                  }`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

// 2. Footer
const Footer = () => (
  <footer className="bg-brand-gray pt-16 pb-8 border-t border-white/5">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div className="col-span-1 md:col-span-2 space-y-4">
           <div className="text-3xl font-black tracking-tighter text-white italic">
                SOUND<span className="text-brand-accent">4</span>FRIENDS
           </div>
           <p className="text-gray-400 text-sm max-w-sm leading-relaxed">
             Der Podcast für elektronische Musik. Jeden Monat neu, direkt aus dem Club in deine Ohren.
             Deep House, Techno & Electronica.
           </p>
           <div className="flex items-center space-x-2 text-brand-accent text-sm">
             <Rss size={14} />
             <span>RSS Feed Verfügbar</span>
           </div>
        </div>
        <div>
          <h3 className="text-white font-bold uppercase tracking-wider mb-6 text-sm">Menü</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><Link to="/" className="hover:text-brand-accent transition-colors flex items-center"><span className="w-1 h-1 bg-brand-accent rounded-full mr-2"></span>Startseite</Link></li>
            <li><Link to="/artists" className="hover:text-brand-accent transition-colors flex items-center"><span className="w-1 h-1 bg-brand-accent rounded-full mr-2"></span>Artists</Link></li>
            <li><Link to="/faq" className="hover:text-brand-accent transition-colors flex items-center"><span className="w-1 h-1 bg-brand-accent rounded-full mr-2"></span>FAQ</Link></li>
            <li><Link to="/kontakt" className="hover:text-brand-accent transition-colors flex items-center"><span className="w-1 h-1 bg-brand-accent rounded-full mr-2"></span>Kontakt</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-bold uppercase tracking-wider mb-6 text-sm">Social</h3>
          <div className="flex space-x-4">
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#E1306C] transition-all duration-300"><Instagram size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#1DB954] transition-all duration-300"><Music size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#A855F7] transition-all duration-300"><Mic2 size={20} /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-600 text-sm">
        <div>&copy; {new Date().getFullYear()} Sound4Friends. Alle Rechte vorbehalten.</div>
        <div className="flex space-x-6">
          <Link to="/impressum" className="hover:text-gray-400 hover:text-brand-accent transition-colors">Impressum</Link>
          <Link to="/datenschutz" className="hover:text-gray-400 hover:text-brand-accent transition-colors">Datenschutz</Link>
          <Link to="/admin" className="hover:text-gray-400 hover:text-brand-accent transition-colors">Login</Link>
        </div>
      </div>
    </div>
  </footer>
);

// 3. Audio Player (Global)
interface PlayerProps {
  currentEpisode: Episode | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onClose: () => void;
}

const PlayerBar = ({ currentEpisode, isPlaying, onPlayPause, onClose }: PlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (currentEpisode && audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentEpisode]);

  // Volume effect
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration && !isNaN(duration)) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const skip = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime += seconds;
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current && audioRef.current.duration) {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const width = rect.width;
      const newTime = (x / width) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress((x / width) * 100);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (val > 0 && isMuted) setIsMuted(false);
    if (val === 0) setIsMuted(true);
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      // Restore previous volume if it was 0
      if (volume === 0) setVolume(0.5); 
    } else {
      setIsMuted(true);
    }
  };

  if (!currentEpisode) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full bg-brand-gray/95 backdrop-blur-lg border-t border-brand-accent/20 p-3 md:p-4 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.5)] animate-fade-in-up">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Info */}
        <div className="hidden md:flex items-center space-x-4 w-1/4 truncate group">
          <div className="w-12 h-12 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0 shadow-lg relative">
             <img src={currentEpisode.imageUrl} alt="Cover" className={`w-full h-full object-cover ${isPlaying ? 'animate-pulse-slow' : ''}`} />
             <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
          </div>
          <div className="overflow-hidden">
            <h4 className="text-white font-bold text-sm truncate group-hover:text-brand-accent transition-colors">{currentEpisode.title}</h4>
            <p className="text-gray-400 text-xs truncate">{currentEpisode.description}</p>
          </div>
        </div>

        {/* Mobile Info (smaller) */}
        <div className="md:hidden flex items-center w-1/4 truncate">
            <h4 className="text-white font-bold text-sm truncate">{currentEpisode.title}</h4>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center w-1/2 md:w-1/2">
          <div className="flex items-center space-x-4 md:space-x-8 mb-3">
            <button onClick={() => skip(-10)} className="text-gray-400 hover:text-white transition-colors hover:scale-110 transform" title="-10s">
                <SkipBack size={20} />
            </button>
            <button 
              onClick={onPlayPause}
              className="w-12 h-12 rounded-full bg-brand-accent hover:bg-white text-black flex items-center justify-center transition-all shadow-[0_0_20px_rgba(66,140,199,0.4)] hover:shadow-[0_0_30px_rgba(255,255,255,0.6)] hover:scale-105"
            >
              {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
            </button>
            <button onClick={() => skip(30)} className="text-gray-400 hover:text-white transition-colors hover:scale-110 transform" title="+30s">
                <SkipForward size={20} />
            </button>
          </div>
          {/* Progress Bar */}
          <div 
            className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden cursor-pointer group"
            onClick={handleSeek}
          >
            <div 
              className="bg-brand-accent h-full transition-all duration-100 relative group-hover:bg-brand-accent2 shadow-[0_0_10px_rgba(66,140,199,0.8)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <audio 
            ref={audioRef} 
            src={currentEpisode.audioUrl} 
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => onPlayPause()} 
          />
        </div>

        {/* Volume & Close */}
        <div className="w-1/4 flex items-center justify-end space-x-2 md:space-x-4">
           {/* Volume Slider */}
           <div className="flex items-center space-x-2 group">
             <button onClick={toggleMute} className="text-gray-400 hover:text-white p-1" title={isMuted ? "Unmute" : "Mute"}>
                {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
             </button>
             <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={isMuted ? 0 : volume} 
                onChange={handleVolumeChange}
                className="hidden sm:block w-16 md:w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer 
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-brand-accent [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:hover:scale-125
                [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:bg-brand-accent [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-none [&::-moz-range-thumb]:shadow-lg [&::-moz-range-thumb]:transition-transform [&::-moz-range-thumb]:hover:scale-125"
                title="Volume"
             />
           </div>

           <button onClick={onClose} className="text-gray-500 hover:text-white p-2 transition-colors border-l border-white/10 ml-2 pl-4">
             <X size={20} />
           </button>
        </div>
      </div>
    </div>
  );
};

// 4. Hero Carousel
const HeroSlider = () => {
  const slides = [
    { 
      image: IMAGES.HERO_1, 
      title: "EPISODE #028", 
      subtitle: "OUT NOW • DEEP HOUSE" 
    },
    { 
      image: IMAGES.ARTISTS_BOTH, 
      title: "SOUND4FRIENDS", 
      subtitle: "ON TOUR • MEET THE CREW" 
    },
    { 
      image: IMAGES.HERO_2, 
      title: "GUEST MIXES", 
      subtitle: "LIVE • FROM THE STUDIO" 
    }
  ];

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent(prev => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-[80vh] min-h-[600px] w-full overflow-hidden bg-black group">
      {slides.map((slide, index) => (
        <div 
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
        >
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/20 to-transparent z-10" />
          <div className="absolute inset-0 bg-black/30 z-10 mix-blend-multiply" />
          
          <img 
            src={slide.image} 
            alt={slide.title} 
            className={`w-full h-full object-cover object-center ${index === current ? 'animate-ken-burns' : ''}`} 
          />
          
          {/* Content */}
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4 pb-12">
            <span className={`text-brand-accent font-bold tracking-[0.3em] text-xs md:text-sm mb-4 uppercase ${index === current ? 'animate-fade-in-up' : 'opacity-0'}`}>
              {slide.subtitle}
            </span>
            <h1 className={`text-6xl md:text-8xl font-black text-white italic tracking-tighter mb-8 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] ${index === current ? 'animate-fade-in-up' : 'opacity-0'} delay-100`}>
              {slide.title}
            </h1>
            <button className={`bg-white text-black font-bold uppercase tracking-widest px-8 py-3 hover:bg-brand-accent transition-colors duration-300 ${index === current ? 'animate-fade-in-up' : 'opacity-0'} delay-200`}>
              Jetzt anhören
            </button>
          </div>
        </div>
      ))}
      
      {/* Dots */}
      <div className="absolute bottom-8 left-0 w-full z-30 flex justify-center space-x-4">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-1 transition-all duration-300 rounded-full ${
              idx === current ? 'bg-brand-accent w-12' : 'bg-white/30 w-6 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

// --- PAGES ---

// Home Page
const HomePage = ({ episodes, onPlay, isLoading }: { episodes: Episode[], onPlay: (ep: Episode) => void, isLoading: boolean }) => {
  const [visibleCount, setVisibleCount] = useState(6);

  const handleShare = async (ep: Episode, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/#ep-${ep.id}`;
    
    // Check for native share support (Mobile/Modern Browsers)
    if (navigator.share) {
      try {
        await navigator.share({
          title: ep.title,
          text: `Hör dir "${ep.title}" auf Sound4Friends an!`,
          url: url,
        });
      } catch (err) {
        console.log('Sharing failed or cancelled', err);
      }
    } else {
      // Fallback to clipboard for Desktop/Unsupported browsers
      navigator.clipboard.writeText(url).then(() => {
        alert(`Link kopiert!\n${url}`);
      });
    }
  };

  const visibleEpisodes = episodes.slice(0, visibleCount);
  const hasMore = visibleCount < episodes.length;

  return (
    <div className="min-h-screen bg-brand-dark">
      <HeroSlider />
      
      {/* Intro */}
      <section className="py-24 px-4 max-w-4xl mx-auto text-center relative overflow-hidden animate-fade-in-up">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-brand-accent/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-brand-accent2/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none"></div>
        
        <h2 className="text-4xl md:text-5xl font-black text-white mb-8 italic tracking-tight">
          SOUND<span className="text-brand-accent">4</span>FRIENDS
        </h2>
        <p className="text-gray-400 text-lg md:text-xl leading-relaxed font-light mb-12">
          Dein ultimatives Ziel für elektronische Klänge. Wir kuratieren die besten Beats, 
          von atmosphärischem Deep House bis zu treibendem Techno, direkt für deine Playlist.
        </p>
        
        {/* RSS Platforms */}
        <div className="flex flex-wrap justify-center gap-4">
           {['Spotify', 'Apple Podcasts', 'Amazon Music', 'SoundCloud'].map(platform => (
             <button key={platform} className="group px-6 py-3 rounded-full bg-white/5 border border-white/10 text-gray-300 hover:border-brand-accent hover:text-white transition-all flex items-center space-x-2">
               <Music size={16} className="group-hover:text-brand-accent transition-colors" />
               <span className="font-medium">{platform}</span>
             </button>
           ))}
        </div>
      </section>

      {/* Latest Episodes Grid */}
      <section className="bg-brand-gray py-24 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-16">
            <div>
              <h3 className="text-3xl font-black text-white italic tracking-tighter">NEUESTE EPISODEN</h3>
              <p className="text-gray-500 mt-2 text-sm uppercase tracking-widest">Frisch aus dem Studio</p>
            </div>
            
            {/* Visual Indicator of "JS Loading" */}
            <div className="hidden md:flex items-center text-xs font-mono text-gray-500">
              <span className={`w-2 h-2 rounded-full mr-2 ${isLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></span>
              {isLoading ? 'FEED WIRD SYNCHRONISIERT...' : 'FEED AKTIV'}
            </div>
          </div>

          {isLoading ? (
             <div className="flex flex-col justify-center items-center py-20 space-y-4">
               <Loader2 className="w-10 h-10 text-brand-accent animate-spin" />
               <div className="text-gray-500 text-sm font-mono tracking-widest animate-pulse">LADE RSS FEED...</div>
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {visibleEpisodes.map(ep => (
                <div key={ep.id} className="group bg-brand-card border border-white/5 rounded-2xl overflow-hidden hover:border-brand-accent/50 hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] transition-all duration-500 animate-fade-in-up">
                  <div className="relative aspect-square overflow-hidden bg-gray-900">
                    <img src={ep.imageUrl} alt={ep.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                      <button 
                        onClick={() => onPlay(ep)}
                        className="w-20 h-20 rounded-full bg-brand-accent text-black flex items-center justify-center transform scale-0 group-hover:scale-100 transition-transform duration-300 delay-100 hover:scale-110 shadow-[0_0_20px_rgba(66,140,199,0.6)]"
                      >
                        <Play size={40} fill="currentColor" className="ml-1" />
                      </button>
                    </div>
                    <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-xs text-white font-mono border border-white/10">
                      {ep.duration}
                    </div>
                    {/* Share Button Overlay */}
                    <button 
                      onClick={(e) => handleShare(ep, e)}
                      className="absolute top-4 left-4 p-2 rounded-full bg-black/70 text-white backdrop-blur-md hover:bg-brand-accent hover:text-black transition-colors opacity-0 group-hover:opacity-100 duration-300 transform hover:scale-110"
                      title="Teilen"
                    >
                      <Share2 size={16} />
                    </button>
                  </div>
                  <div className="p-8">
                    <div className="flex justify-between items-center mb-4">
                      <div className="text-brand-accent text-xs font-bold uppercase tracking-widest">{ep.date}</div>
                      <div className="text-gray-600 text-xs uppercase font-bold tracking-widest">#{ep.episodeNumber || ep.id.replace('ep-', '')}</div>
                    </div>
                    <h4 className="text-white font-bold text-xl mb-3 leading-tight group-hover:text-brand-accent transition-colors">{ep.title}</h4>
                    <p className="text-gray-400 text-sm line-clamp-2 mb-6 leading-relaxed">{ep.description}</p>
                    <div className="flex gap-2">
                        <button onClick={() => onPlay(ep)} className="flex-1 py-3 rounded border border-white/10 text-white text-sm font-bold uppercase tracking-wider hover:bg-white hover:text-black transition-all flex items-center justify-center group-hover:border-brand-accent/30">
                        Play
                        </button>
                        <button onClick={(e) => handleShare(ep, e)} className="px-4 py-3 rounded border border-white/10 text-gray-400 hover:text-white hover:border-brand-accent transition-all" title="Teilen">
                            <Share2 size={18} />
                        </button>
                    </div>
                    <div className="mt-4 flex items-center text-xs text-gray-500">
                        <BarChart3 size={12} className="mr-1" /> {ep.playCount || 0} Plays
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {hasMore && (
            <div className="mt-16 text-center">
               <button 
                 onClick={() => setVisibleCount(prev => prev + 6)}
                 className="text-gray-400 hover:text-brand-accent text-sm font-bold uppercase tracking-widest flex items-center justify-center mx-auto transition-colors"
               >
                 Mehr Episoden laden <ExternalLink size={14} className="ml-2" />
               </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

// Artists Page
const ArtistsPage = ({ artists }: { artists: Artist[] }) => {
  return (
    <div className="pt-32 pb-20 px-4 min-h-screen bg-brand-dark">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-black text-white italic mb-20 text-center tracking-tighter animate-fade-in-up">THE <span className="text-brand-accent">ARTISTS</span></h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          {artists.map(artist => (
            <div key={artist.id} className="relative group perspective animate-fade-in-up">
              <div className="absolute -inset-2 bg-gradient-to-r from-brand-accent to-brand-accent2 rounded-2xl blur-lg opacity-20 group-hover:opacity-60 transition duration-500"></div>
              <div className="relative bg-brand-card rounded-xl overflow-hidden border border-white/10 transform transition-transform duration-500 hover:-translate-y-2">
                <div className="aspect-w-16 aspect-h-9 h-96 overflow-hidden bg-gray-900">
                  <img src={artist.image} alt={artist.name} className="w-full h-full object-cover object-top grayscale group-hover:grayscale-0 transition-all duration-700" />
                </div>
                <div className="p-8 relative">
                  <div className="absolute top-0 right-0 -mt-8 mr-8 w-16 h-16 bg-brand-accent text-black rounded-full flex items-center justify-center font-black text-2xl shadow-lg transform rotate-12 group-hover:rotate-0 transition-transform">
                    {artist.name.charAt(0)}
                  </div>
                  <h2 className="text-3xl font-black text-white italic mb-2">{artist.name}</h2>
                  <p className="text-brand-accent font-mono text-sm uppercase tracking-widest mb-6">{artist.role}</p>
                  <p className="text-gray-400 leading-relaxed mb-8">{artist.bio}</p>
                  <div className="flex space-x-4">
                     <button className="p-3 rounded-full bg-white/5 text-gray-400 hover:text-white hover:bg-[#E1306C] transition-all"><Instagram size={20}/></button>
                     <button className="p-3 rounded-full bg-white/5 text-gray-400 hover:text-white hover:bg-[#1DB954] transition-all"><Music size={20}/></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// FAQ Page (Unchanged mostly)
const FaqPage = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="pt-32 pb-20 px-4 min-h-screen bg-brand-dark">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-5xl font-black text-white italic mb-16 text-center tracking-tighter animate-fade-in-up">FAQ</h1>
        <div className="space-y-4 animate-fade-in-up">
          {FAQS.map((faq, idx) => (
            <div key={idx} className={`bg-brand-card rounded-lg overflow-hidden border ${openIndex === idx ? 'border-brand-accent/50' : 'border-white/5'} transition-all`}>
              <button 
                className="w-full p-6 text-left flex justify-between items-center focus:outline-none"
                onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
              >
                <span className={`text-lg font-bold ${openIndex === idx ? 'text-brand-accent' : 'text-white'}`}>{faq.question}</span>
                <span className={`transform transition-transform duration-300 ${openIndex === idx ? 'rotate-180' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${openIndex === idx ? 'bg-brand-accent text-black' : 'bg-white/5 text-gray-400'}`}>
                    ▼
                  </div>
                </span>
              </button>
              <div 
                className={`overflow-hidden transition-all duration-300 ease-in-out ${openIndex === idx ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}
              >
                <div className="p-6 pt-0 text-gray-400 leading-relaxed border-t border-white/5 mt-2">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Contact Page (Updated with DSGVO)
const ContactPage = () => {
  const [status, setStatus] = useState<'idle' | 'success'>('idle');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedPrivacy) return; // Should be handled by 'required' attribute, but double check
    setStatus('success');
    setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <div className="pt-32 pb-20 px-4 min-h-screen bg-brand-dark">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div className="flex flex-col justify-center animate-fade-in-up">
          <h1 className="text-6xl font-black text-white italic mb-8 tracking-tighter">KONTAKT <span className="text-brand-accent">AUFNEHMEN</span></h1>
          <p className="text-gray-400 text-lg mb-12 leading-relaxed max-w-md">
            Du hast Fragen, Feedback oder möchtest uns buchen? Wir sind immer offen für neue Projekte und Kooperationen.
          </p>
          
          <div className="space-y-8">
            <div className="flex items-center space-x-6 group">
              <div className="w-16 h-16 rounded-2xl bg-brand-card border border-white/10 flex items-center justify-center text-brand-accent group-hover:border-brand-accent transition-colors shadow-lg">
                <Mail size={28} />
              </div>
              <div>
                <div className="text-gray-500 text-xs uppercase tracking-widest mb-1">Email Uns</div>
                <div className="text-white font-bold text-lg">info@sound4friends.de</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-brand-card p-10 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden animate-fade-in-up delay-100">
          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            {/* Form Fields ... */}
             <div>
                <label className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-2">Name</label>
                <input required type="text" className="w-full bg-black/40 border border-white/10 rounded-lg p-4 text-white focus:border-brand-accent focus:ring-1 focus:ring-brand-accent focus:outline-none transition-all placeholder-gray-700" placeholder="Dein Name" />
              </div>
              <div>
                <label className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-2">Email</label>
                <input required type="email" className="w-full bg-black/40 border border-white/10 rounded-lg p-4 text-white focus:border-brand-accent focus:ring-1 focus:ring-brand-accent focus:outline-none transition-all placeholder-gray-700" placeholder="deine@email.de" />
              </div>
              <div>
                <label className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-2">Nachricht</label>
                <textarea required className="w-full bg-black/40 border border-white/10 rounded-lg p-4 text-white h-32 focus:border-brand-accent focus:ring-1 focus:ring-brand-accent focus:outline-none transition-all placeholder-gray-700" placeholder="Deine Nachricht an uns..." />
              </div>
            
            {/* DSGVO Checkbox */}
            <div className="flex items-start">
               <div className="flex items-center h-5">
                 <input 
                    id="privacy" 
                    type="checkbox" 
                    required 
                    checked={acceptedPrivacy}
                    onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                    className="w-4 h-4 border border-gray-600 rounded bg-black/40 focus:ring-1 focus:ring-brand-accent text-brand-accent accent-brand-accent cursor-pointer" 
                 />
               </div>
               <div className="ml-3 text-xs leading-5 text-gray-400">
                 <label htmlFor="privacy" className="font-medium text-gray-300 cursor-pointer">Datenschutz Zustimmung</label>
                 <p className="mt-1">
                   Ich habe die <Link to="/datenschutz" className="text-brand-accent hover:underline">Datenschutzerklärung</Link> zur Kenntnis genommen. 
                   Ich stimme zu, dass meine Angaben und Daten zur Beantwortung meiner Anfrage elektronisch erhoben und gespeichert werden.
                   <br/>
                   <span className="text-gray-500 text-[10px]">Hinweis: Sie können Ihre Einwilligung jederzeit für die Zukunft per E-Mail an info@sound4friends.de widerrufen.</span>
                 </p>
               </div>
            </div>

            <button 
              type="submit" 
              disabled={!acceptedPrivacy}
              className={`w-full font-bold uppercase tracking-wider py-5 rounded-lg transition-all flex justify-center items-center shadow-lg 
                ${status === 'success' ? 'bg-green-500 text-white' : ''}
                ${!acceptedPrivacy && status !== 'success' ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-white text-black hover:bg-brand-accent cursor-pointer'}
              `}
            >
               {status === 'success' ? <CheckCircle className="mr-2" /> : 'Nachricht Senden'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Impressum & Privacy (Simplified)
const SimplePage = ({ title, content }: { title: string, content: React.ReactNode }) => (
  <div className="pt-32 pb-20 px-4 min-h-screen bg-brand-dark animate-fade-in-up">
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8 border-b border-gray-800 pb-4">{title}</h1>
      <div className="prose prose-invert prose-lg text-gray-400">
        {content}
      </div>
    </div>
  </div>
);

// --- ADMIN ---

const AdminLogin = ({ onLogin }: { onLogin: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'password') {
      onLogin();
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 animate-fade-in">
      <div className="max-w-md w-full bg-brand-gray p-8 rounded-xl border border-gray-800 shadow-2xl animate-fade-in-up">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-white italic">ADMIN ACCESS</h2>
          <p className="text-gray-500 text-sm mt-2">Sound4Friends Dashboard</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="text-xs text-gray-500 uppercase font-bold">Benutzername</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full mt-2 p-3 bg-black border border-gray-700 text-white rounded focus:border-brand-accent focus:outline-none" />
          </div>
          <div>
            <label className="text-xs text-gray-500 uppercase font-bold">Passwort</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full mt-2 p-3 bg-black border border-gray-700 text-white rounded focus:border-brand-accent focus:outline-none" />
          </div>
          {error && <div className="text-red-500 text-sm">Ungültige Zugangsdaten (Test: admin / password)</div>}
          <button type="submit" className="w-full bg-brand-accent text-black font-bold py-3 rounded hover:bg-white transition-colors">LOGIN</button>
        </form>
      </div>
    </div>
  );
};

// --- FILE UPLOAD COMPONENT ---
const FileUploader = ({ onUpload, type, folder }: { onUpload: (url: string) => void, type: 'image' | 'audio', folder: string }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const simulateUpload = (file: File) => {
    setStatus('uploading');
    setProgress(0);
    setErrorMessage(null);

    // 1. Validation Logic
    if (type === 'image' && !file.type.startsWith('image/')) {
      setStatus('error');
      setErrorMessage('Ungültiges Format: Bitte nur Bilddateien hochladen.');
      return;
    }
    if (type === 'audio' && !file.type.startsWith('audio/')) {
      setStatus('error');
      setErrorMessage('Ungültiges Format: Bitte nur Audiodateien (MP3, WAV) hochladen.');
      return;
    }

    // 2. Simulation Loop
    let currentProgress = 0;
    const interval = setInterval(() => {
      // Simulate random speed variations
      const increment = Math.random() * 15;
      currentProgress += increment;

      if (currentProgress >= 100) {
        clearInterval(interval);
        
        // 3. Simulate Random Network Failure (approx 5% chance)
        if (Math.random() > 0.95) {
          setStatus('error');
          setErrorMessage('Netzwerkfehler: Upload fehlgeschlagen. Bitte erneut versuchen.');
          setProgress(0);
        } else {
          // Success
          const url = URL.createObjectURL(file);
          onUpload(url);
          setProgress(100);
          setStatus('success');
        }
      } else {
        setProgress(Math.min(currentProgress, 99)); // Cap at 99 until finished
      }
    }, 200);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (status === 'uploading') return; 
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      simulateUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      simulateUpload(e.target.files[0]);
    }
  };

  const resetUpload = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStatus('idle');
    setProgress(0);
    setErrorMessage(null);
  };

  return (
    <div 
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-all relative overflow-hidden group
        ${status === 'error' ? 'border-red-500 bg-red-500/5' : ''}
        ${status === 'success' ? 'border-green-500 bg-green-500/5' : ''}
        ${status === 'idle' && isDragging ? 'border-brand-accent bg-brand-accent/10' : ''}
        ${status === 'idle' && !isDragging ? 'border-gray-700 hover:border-gray-500 bg-black' : ''}
        ${status === 'uploading' ? 'border-brand-accent bg-black' : ''}
      `}
      onDragOver={(e) => { e.preventDefault(); if(status === 'idle' || status === 'error') setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      onClick={() => status !== 'uploading' && status !== 'success' && document.getElementById(`file-input-${folder}`)?.click()}
    >
      <input 
        id={`file-input-${folder}`}
        type="file" 
        className="hidden" 
        accept={type === 'image' ? "image/*" : "audio/*"}
        onChange={handleFileSelect}
        disabled={status === 'uploading' || status === 'success'}
      />

      {/* IDLE STATE */}
      {status === 'idle' && (
        <>
          {type === 'image' ? <ImageIcon className="mx-auto mb-4 text-gray-400 group-hover:text-white transition-colors" size={32} /> : <FileAudio className="mx-auto mb-4 text-gray-400 group-hover:text-white transition-colors" size={32} />}
          <div className="text-sm font-bold text-white mb-1">Drag & Drop {type === 'image' ? 'Image' : 'Audio'}</div>
          <div className="text-xs text-gray-500 mb-2">oder klicken zum Auswählen</div>
          <div className="text-xs font-mono text-brand-accent bg-brand-card py-1 px-2 rounded inline-block">{folder}</div>
        </>
      )}

      {/* UPLOADING STATE */}
      {status === 'uploading' && (
        <div className="flex flex-col items-center justify-center py-2">
           <Loader2 className="animate-spin text-brand-accent mb-3" size={32} />
           <div className="text-white font-bold text-sm mb-2">Upload läuft...</div>
           <div className="w-full max-w-[200px] bg-gray-800 rounded-full h-2 mb-2 overflow-hidden">
              <div className="bg-brand-accent h-full transition-all duration-200" style={{ width: `${progress}%` }}></div>
           </div>
           <div className="text-xs text-gray-500 font-mono">{Math.round(progress)}%</div>
        </div>
      )}

      {/* ERROR STATE */}
      {status === 'error' && (
        <div className="flex flex-col items-center">
           <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mb-3 text-red-500">
             <FileWarning size={24} />
           </div>
           <div className="text-red-500 font-bold text-sm mb-1">Fehler beim Upload</div>
           <p className="text-gray-400 text-xs mb-4 max-w-[200px]">{errorMessage}</p>
           <button 
             onClick={resetUpload}
             className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold rounded flex items-center transition-colors"
           >
             <RefreshCw size={12} className="mr-2" /> Erneut versuchen
           </button>
        </div>
      )}

      {/* SUCCESS STATE */}
      {status === 'success' && (
        <div className="flex flex-col items-center animate-fade-in-up">
           <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mb-3 text-green-500">
             <CheckCircle size={24} />
           </div>
           <div className="text-green-500 font-bold text-sm mb-1">Upload erfolgreich!</div>
           <div className="text-xs text-gray-500 mb-2">Datei gespeichert in:</div>
           <div className="text-xs font-mono text-gray-400 bg-gray-900 py-1 px-2 rounded mb-3">{folder}</div>
           <button 
             onClick={resetUpload}
             className="text-xs text-gray-500 hover:text-white underline"
           >
             Andere Datei hochladen
           </button>
        </div>
      )}
    </div>
  );
};

const AdminDashboard = ({ 
  episodes, artists,
  onAddEpisode, onUpdateEpisode, onDeleteEpisode,
  onAddArtist, onUpdateArtist, onDeleteArtist,
  onLogout 
}: { 
  episodes: Episode[], artists: Artist[],
  onAddEpisode: (ep: Episode) => void, onUpdateEpisode: (ep: Episode) => void, onDeleteEpisode: (id: string) => void,
  onAddArtist: (a: Artist) => void, onUpdateArtist: (a: Artist) => void, onDeleteArtist: (id: string) => void,
  onLogout: () => void 
}) => {
  const [view, setView] = useState<'dashboard' | 'episodes' | 'artists' | 'rss'>('dashboard');
  
  // Episode Form State
  const [editingEpId, setEditingEpId] = useState<string | null>(null);
  const [epForm, setEpForm] = useState<Partial<Episode>>({
    title: '', description: '', audioUrl: '', date: new Date().toISOString().split('T')[0], duration: '',
    season: 1, episodeNumber: episodes.length + 1, episodeType: 'full', explicit: false, author: 'Sound4Friends'
  });

  // Artist Form State
  const [editingArtistId, setEditingArtistId] = useState<string | null>(null);
  const [artistForm, setArtistForm] = useState<Partial<Artist>>({
    name: '', role: '', bio: '', image: ''
  });

  // Episode Handlers
  const handleEpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const episodeData: Episode = {
      id: editingEpId || `ep-${Date.now()}`,
      title: epForm.title!,
      description: epForm.description!,
      audioUrl: epForm.audioUrl!,
      imageUrl: epForm.imageUrl || IMAGES.LOGO_SQUARE,
      date: epForm.date!,
      duration: epForm.duration || '00:00',
      season: isNaN(Number(epForm.season)) ? 1 : Number(epForm.season),
      episodeNumber: isNaN(Number(epForm.episodeNumber)) ? 0 : Number(epForm.episodeNumber),
      episodeType: epForm.episodeType || 'full',
      explicit: epForm.explicit,
      author: epForm.author,
      playCount: epForm.playCount || 0
    };

    if (editingEpId) {
      onUpdateEpisode(episodeData);
    } else {
      onAddEpisode(episodeData);
    }
    setEditingEpId(null);
    setEpForm({ title: '', description: '', audioUrl: '', date: '', duration: '', season: 1, episodeNumber: 0, episodeType: 'full', explicit: false, author: 'Sound4Friends' });
    setView('episodes');
  };

  const startEditEp = (ep: Episode) => {
    setEditingEpId(ep.id);
    setEpForm(ep);
    setView('episodes'); // In case called from dashboard
  };

  // Artist Handlers
  const handleArtistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const artistData: Artist = {
      id: editingArtistId || `art-${Date.now()}`,
      name: artistForm.name!,
      role: artistForm.role!,
      bio: artistForm.bio!,
      image: artistForm.image || IMAGES.ARTIST_1
    };
    if (editingArtistId) {
      onUpdateArtist(artistData);
    } else {
      onAddArtist(artistData);
    }
    setEditingArtistId(null);
    setArtistForm({ name: '', role: '', bio: '', image: '' });
  };

   const startEditArtist = (artist: Artist) => {
    setEditingArtistId(artist.id);
    setArtistForm(artist);
  };


  const generateRSS = () => {
    const buildDate = new Date().toUTCString();
    return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <title>Sound4Friends Podcast</title>
  <description>Deep House & Techno - Der Podcast für elektronische Musik.</description>
  <link>https://sound4friends.de</link>
  <language>de</language>
  <copyright>Sound4Friends</copyright>
  <lastBuildDate>${buildDate}</lastBuildDate>
  <itunes:author>Sound4Friends Crew</itunes:author>
  <itunes:explicit>no</itunes:explicit>
  <itunes:type>episodic</itunes:type>
  <itunes:owner>
    <itunes:name>Sound4Friends Crew</itunes:name>
    <itunes:email>info@sound4friends.de</itunes:email>
  </itunes:owner>
  <itunes:image href="${IMAGES.LOGO_SQUARE}"/>
  ${episodes.map(ep => {
    const pubDate = new Date(ep.date).toUTCString();
    return `
  <item>
    <title><![CDATA[${ep.title}]]></title>
    <description><![CDATA[${ep.description}]]></description>
    <itunes:summary><![CDATA[${ep.description}]]></itunes:summary>
    <link>https://sound4friends.de/#ep-${ep.id}</link>
    <guid isPermaLink="false">${ep.id}</guid>
    <enclosure url="${ep.audioUrl}" type="audio/mpeg" length="0" />
    <pubDate>${pubDate}</pubDate>
    <itunes:duration>${ep.duration}</itunes:duration>
    <itunes:image href="${ep.imageUrl}"/>
    <itunes:author>${ep.author || 'Sound4Friends'}</itunes:author>
    <itunes:season>${ep.season || 1}</itunes:season>
    <itunes:episode>${ep.episodeNumber}</itunes:episode>
    <itunes:episodeType>${ep.episodeType || 'full'}</itunes:episodeType>
    <itunes:explicit>${ep.explicit ? 'yes' : 'no'}</itunes:explicit>
  </item>`;
  }).join('')}
</channel>
</rss>`;
  };

  const downloadFeed = () => {
    const rssContent = generateRSS();
    const blob = new Blob([rssContent], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'feed.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-brand-dark flex animate-fade-in">
      {/* Sidebar */}
      <div className="w-64 bg-brand-gray border-r border-gray-800 p-6 hidden md:block">
        <h2 className="text-white font-black italic mb-10">ADMIN PANEL</h2>
        
        {/* Added Back to Website Button */}
        <Link to="/" className="flex items-center text-gray-400 hover:text-white mb-8 transition-colors text-sm font-bold uppercase tracking-wider group">
          <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> 
          Zur Website
        </Link>

        <nav className="space-y-4">
          <button onClick={() => setView('dashboard')} className={`w-full text-left p-2 rounded flex items-center ${view === 'dashboard' ? 'bg-gray-800 text-brand-accent' : 'text-gray-400 hover:text-white'}`}>
            <BarChart3 size={18} className="mr-3" /> Statistik & Dashboard
          </button>
          <button onClick={() => { setView('episodes'); setEditingEpId(null); }} className={`w-full text-left p-2 rounded flex items-center ${view === 'episodes' ? 'bg-gray-800 text-brand-accent' : 'text-gray-400 hover:text-white'}`}>
            <LayoutDashboard size={18} className="mr-3" /> Episoden Manager
          </button>
           <button onClick={() => { setView('artists'); setEditingArtistId(null); }} className={`w-full text-left p-2 rounded flex items-center ${view === 'artists' ? 'bg-gray-800 text-brand-accent' : 'text-gray-400 hover:text-white'}`}>
            <Users size={18} className="mr-3" /> Artist Manager
          </button>
          <button onClick={() => setView('rss')} className={`w-full text-left p-2 rounded flex items-center ${view === 'rss' ? 'bg-gray-800 text-brand-accent' : 'text-gray-400 hover:text-white'}`}>
            <Rss size={18} className="mr-3" /> RSS Feed
          </button>
        </nav>
        <button onClick={onLogout} className="mt-20 flex items-center text-red-500 hover:text-red-400 text-sm">
          <LogOut size={16} className="mr-2" /> Logout
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        
        {/* DASHBOARD & STATS */}
        {view === 'dashboard' && (
           <div className="animate-fade-in-up">
              <h1 className="text-3xl font-bold text-white mb-8">Plays Statistik</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                  <div className="bg-brand-gray p-6 rounded-xl border border-gray-800">
                    <div className="text-gray-500 text-xs uppercase font-bold tracking-widest mb-2">Total Plays</div>
                    <div className="text-4xl font-black text-white">{episodes.reduce((acc, curr) => acc + (curr.playCount || 0), 0)}</div>
                  </div>
                  <div className="bg-brand-gray p-6 rounded-xl border border-gray-800">
                     <div className="text-gray-500 text-xs uppercase font-bold tracking-widest mb-2">Total Episoden</div>
                     <div className="text-4xl font-black text-brand-accent">{episodes.length}</div>
                  </div>
              </div>

              <h2 className="text-xl font-bold text-white mb-6">Top Episoden</h2>
              <div className="space-y-4">
                 {[...episodes].sort((a,b) => (b.playCount || 0) - (a.playCount || 0)).slice(0, 5).map((ep, idx) => (
                    <div key={ep.id} className="bg-brand-gray p-4 rounded border border-gray-800 flex items-center relative overflow-hidden">
                       <div className="absolute left-0 top-0 bottom-0 bg-brand-accent/10" style={{ width: `${Math.min((ep.playCount || 0), 100)}%` }}></div>
                       <div className="font-mono text-gray-500 mr-4 w-6 relative z-10">#{idx + 1}</div>
                       <div className="flex-1 relative z-10">
                          <div className="text-white font-bold">{ep.title}</div>
                          <div className="text-xs text-gray-500">{ep.date}</div>
                       </div>
                       <div className="font-bold text-brand-accent relative z-10">{ep.playCount || 0} plays</div>
                    </div>
                 ))}
              </div>
           </div>
        )}

        {/* EPISODES MANAGER */}
        {view === 'episodes' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-fade-in-up">
            <div>
               <h1 className="text-3xl font-bold text-white mb-8">Episoden Liste</h1>
               <div className="space-y-4">
                  <button onClick={() => { setEditingEpId(null); setEpForm({ title: '', description: '', audioUrl: '', date: '', duration: '', season: 1, episodeNumber: episodes.length + 1 }); }} className="w-full py-3 bg-brand-accent/20 border border-brand-accent/50 text-brand-accent rounded mb-4 font-bold hover:bg-brand-accent hover:text-white transition">
                      + Neue Episode erstellen
                  </button>
                  {episodes.map(ep => (
                    <div key={ep.id} className="bg-brand-gray p-4 rounded border border-gray-800 flex justify-between items-center group hover:border-brand-accent/30 transition">
                      <div className="flex items-center">
                        <img src={ep.imageUrl} className="w-10 h-10 rounded mr-4 object-cover" alt="" />
                        <div>
                           <div className="text-brand-accent text-xs">#{ep.episodeNumber}</div>
                           <div className="text-white font-bold">{ep.title}</div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button onClick={() => startEditEp(ep)} className="p-2 text-gray-400 hover:text-white bg-black rounded"><Edit size={16}/></button>
                        <button onClick={() => onDeleteEpisode(ep.id)} className="p-2 text-gray-400 hover:text-red-500 bg-black rounded"><Trash2 size={16}/></button>
                      </div>
                    </div>
                  ))}
               </div>
            </div>

            <div>
               <h1 className="text-3xl font-bold text-white mb-8">{editingEpId ? 'Episode Bearbeiten' : 'Neue Episode'}</h1>
               <form onSubmit={handleEpSubmit} className="bg-brand-gray p-8 rounded border border-gray-800 space-y-6">
                  
                  {/* MEDIA UPLOAD SECTION */}
                  <div className="grid grid-cols-2 gap-4 mb-8">
                     <div className="col-span-1">
                        <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Cover Bild</label>
                        <FileUploader 
                           type="image" 
                           folder="/Uploads/Episode-image"
                           onUpload={(url) => setEpForm({...epForm, imageUrl: url})} 
                        />
                        {epForm.imageUrl && <div className="mt-2 text-xs text-green-500 flex items-center"><CheckCircle size={10} className="mr-1"/> Bild ausgewählt</div>}
                     </div>
                     <div className="col-span-1">
                        <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">MP3 Datei</label>
                         <FileUploader 
                           type="audio" 
                           folder="/Uploads/Episode-audio"
                           onUpload={(url) => setEpForm({...epForm, audioUrl: url})} 
                        />
                        {epForm.audioUrl && <div className="mt-2 text-xs text-green-500 flex items-center"><CheckCircle size={10} className="mr-1"/> Audio ausgewählt</div>}
                     </div>
                  </div>

                  {/* APPLE PODCAST FIELDS */}
                  <div className="space-y-4">
                     <input required placeholder="Titel" value={epForm.title} onChange={e => setEpForm({...epForm, title: e.target.value})} className="w-full bg-black border border-gray-700 p-3 rounded text-white focus:border-brand-accent focus:outline-none" />
                     
                     <input placeholder="Autor / Künstler (für itunes:author)" value={epForm.author || ''} onChange={e => setEpForm({...epForm, author: e.target.value})} className="w-full bg-black border border-gray-700 p-3 rounded text-white focus:border-brand-accent focus:outline-none" />

                     <textarea placeholder="Beschreibung (itunes:summary)" value={epForm.description} onChange={e => setEpForm({...epForm, description: e.target.value})} className="w-full bg-black border border-gray-700 p-3 rounded text-white h-32 focus:border-brand-accent focus:outline-none" />
                     
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Staffel (itunes:season)</label>
                          <input type="number" value={epForm.season} onChange={e => setEpForm({...epForm, season: parseInt(e.target.value)})} className="w-full bg-black border border-gray-700 p-3 rounded text-white" />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Episoden Nr. (itunes:episode)</label>
                          <input type="number" value={epForm.episodeNumber} onChange={e => setEpForm({...epForm, episodeNumber: parseInt(e.target.value)})} className="w-full bg-black border border-gray-700 p-3 rounded text-white" />
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Veröffentlichungsdatum</label>
                          <input type="date" value={epForm.date} onChange={e => setEpForm({...epForm, date: e.target.value})} className="w-full bg-black border border-gray-700 p-3 rounded text-white" />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500 mb-1 block">Dauer (MM:SS)</label>
                          <input placeholder="00:00" value={epForm.duration} onChange={e => setEpForm({...epForm, duration: e.target.value})} className="w-full bg-black border border-gray-700 p-3 rounded text-white" />
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="text-xs text-gray-500 mb-1 block">Typ (itunes:episodeType)</label>
                           <select value={epForm.episodeType} onChange={e => setEpForm({...epForm, episodeType: e.target.value as any})} className="w-full bg-black border border-gray-700 p-3 rounded text-white">
                              <option value="full">Full</option>
                              <option value="trailer">Trailer</option>
                              <option value="bonus">Bonus</option>
                           </select>
                        </div>
                        <div className="flex items-center mt-6">
                           <input type="checkbox" checked={epForm.explicit} onChange={e => setEpForm({...epForm, explicit: e.target.checked})} className="mr-2 w-5 h-5 accent-brand-accent" />
                           <span className="text-white text-sm">Explicit Content (itunes:explicit)</span>
                        </div>
                     </div>
                  </div>

                  <button type="submit" className="bg-brand-accent w-full py-4 rounded font-bold text-black hover:bg-white transition flex justify-center items-center">
                    <Save className="mr-2" size={20} /> Episode Speichern
                  </button>
               </form>
            </div>
          </div>
        )}

        {/* ARTISTS MANAGER */}
        {view === 'artists' && (
           <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-fade-in-up">
             <div>
                <h1 className="text-3xl font-bold text-white mb-8">Artists Liste</h1>
                <div className="space-y-4">
                  <button onClick={() => { setEditingArtistId(null); setArtistForm({ name: '', role: '', bio: '', image: '' }); }} className="w-full py-3 bg-brand-accent/20 border border-brand-accent/50 text-brand-accent rounded mb-4 font-bold hover:bg-brand-accent hover:text-white transition">
                      + Neuer Artist
                  </button>
                  {artists.map(art => (
                    <div key={art.id} className="bg-brand-gray p-4 rounded border border-gray-800 flex justify-between items-center">
                      <div className="flex items-center">
                         <img src={art.image} className="w-10 h-10 rounded-full mr-4 object-cover" alt="" />
                         <div className="text-white font-bold">{art.name}</div>
                      </div>
                      <div className="flex space-x-2">
                        <button onClick={() => startEditArtist(art)} className="p-2 text-gray-400 hover:text-white bg-black rounded"><Edit size={16}/></button>
                        <button onClick={() => onDeleteArtist(art.id)} className="p-2 text-gray-400 hover:text-red-500 bg-black rounded"><Trash2 size={16}/></button>
                      </div>
                    </div>
                  ))}
                </div>
             </div>
             <div>
                <h1 className="text-3xl font-bold text-white mb-8">{editingArtistId ? 'Artist Bearbeiten' : 'Neuer Artist'}</h1>
                <form onSubmit={handleArtistSubmit} className="bg-brand-gray p-8 rounded border border-gray-800 space-y-6">
                   <div>
                      <label className="text-xs text-gray-500 uppercase font-bold mb-2 block">Profilbild</label>
                      <FileUploader 
                           type="image" 
                           folder="/Uploads/artist-image"
                           onUpload={(url) => setArtistForm({...artistForm, image: url})} 
                        />
                   </div>
                   <input required placeholder="Name" value={artistForm.name} onChange={e => setArtistForm({...artistForm, name: e.target.value})} className="w-full bg-black border border-gray-700 p-3 rounded text-white focus:border-brand-accent focus:outline-none" />
                   <input required placeholder="Rolle (z.B. Resident DJ)" value={artistForm.role} onChange={e => setArtistForm({...artistForm, role: e.target.value})} className="w-full bg-black border border-gray-700 p-3 rounded text-white focus:border-brand-accent focus:outline-none" />
                   <textarea required placeholder="Biografie" value={artistForm.bio} onChange={e => setArtistForm({...artistForm, bio: e.target.value})} className="w-full bg-black border border-gray-700 p-3 rounded text-white h-32 focus:border-brand-accent focus:outline-none" />
                   
                   <button type="submit" className="bg-brand-accent w-full py-4 rounded font-bold text-black hover:bg-white transition flex justify-center items-center">
                    <Save className="mr-2" size={20} /> Artist Speichern
                  </button>
                </form>
             </div>
           </div>
        )}

        {/* RSS VIEW */}
        {view === 'rss' && (
          <div className="animate-fade-in-up">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-white">RSS Feed Generator (Apple Podcast Ready)</h1>
              <button onClick={downloadFeed} className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded font-bold flex items-center transition-colors">
                <Download size={18} className="mr-2" /> feed.xml herunterladen
              </button>
            </div>
            
            <div className="bg-gray-900 p-6 rounded border border-gray-800 relative">
               <button onClick={() => navigator.clipboard.writeText(generateRSS())} className="absolute top-4 right-4 text-brand-accent hover:text-white flex items-center text-sm">
                 <Copy size={16} className="mr-2" /> XML Kopieren
               </button>
               <pre className="text-xs text-gray-400 overflow-x-auto font-mono whitespace-pre-wrap max-h-[60vh] overflow-y-auto">
                 {generateRSS()}
               </pre>
            </div>
            <p className="mt-4 text-gray-500 text-sm">
              Dieser XML-Code aktualisiert sich automatisch, wenn du Episoden hinzufügst oder bearbeitest. 
              Er enthält alle erforderlichen iTunes-Tags für Apple Podcasts.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};


// --- MAIN APP COMPONENT ---

const App = () => {
  // State
  const [userRole, setUserRole] = useState<UserRole>(UserRole.GUEST);
  
  // Data State with persistence
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Audio State
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Initialize and "Load" Data
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate loading
      
      const savedEpisodes = localStorage.getItem('s4f_episodes');
      const savedArtists = localStorage.getItem('s4f_artists');

      // Initialize Episodes
      if (savedEpisodes) {
        setEpisodes(JSON.parse(savedEpisodes));
      } else {
        // Add random play counts to initial data for stats demo
        const enhancedInitialEpisodes = INITIAL_EPISODES.map(ep => ({
          ...ep,
          playCount: Math.floor(Math.random() * 500) + 50,
          season: 1,
          episodeNumber: parseInt(ep.id.replace('ep-', '')),
          episodeType: 'full' as const,
          explicit: false
        }));
        setEpisodes(enhancedInitialEpisodes);
      }

      // Initialize Artists
      if (savedArtists) {
        setArtists(JSON.parse(savedArtists));
      } else {
        setArtists(INITIAL_ARTISTS);
      }

      setIsLoading(false);
    };
    
    loadData();
  }, []);

  // Persistence
  useEffect(() => {
    if (!isLoading) {
       if(episodes.length > 0) localStorage.setItem('s4f_episodes', JSON.stringify(episodes));
       if(artists.length > 0) localStorage.setItem('s4f_artists', JSON.stringify(artists));
    }
  }, [episodes, artists, isLoading]);

  // Audio Handlers
  const playEpisode = (ep: Episode) => {
    if (currentEpisode?.id === ep.id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentEpisode(ep);
      setIsPlaying(true);
      // Increment stats
      const updatedEpisodes = episodes.map(e => 
        e.id === ep.id ? { ...e, playCount: (e.playCount || 0) + 1 } : e
      );
      setEpisodes(updatedEpisodes);
    }
  };

  const togglePlay = () => setIsPlaying(!isPlaying);
  const closePlayer = () => {
    setIsPlaying(false);
    setCurrentEpisode(null);
  };

  // Admin Data Handlers
  const addEpisode = (ep: Episode) => setEpisodes([ep, ...episodes]);
  const updateEpisode = (updatedEp: Episode) => {
    setEpisodes(episodes.map(ep => ep.id === updatedEp.id ? updatedEp : ep));
  };
  const deleteEpisode = (id: string) => setEpisodes(episodes.filter(e => e.id !== id));

  const addArtist = (artist: Artist) => setArtists([...artists, artist]);
  const updateArtist = (updatedArtist: Artist) => {
    setArtists(artists.map(a => a.id === updatedArtist.id ? updatedArtist : a));
  };
  const deleteArtist = (id: string) => setArtists(artists.filter(a => a.id !== id));

  const login = () => setUserRole(UserRole.ADMIN);
  const logout = () => setUserRole(UserRole.GUEST);

  const Layout = ({ children }: { children?: React.ReactNode }) => {
    const location = useLocation();
    
    return (
      <>
        <Navbar isAdmin={userRole === UserRole.ADMIN} />
        {/* Key prop triggers re-animation on route change */}
        <div key={location.pathname} className="animate-fade-in">
          {children}
        </div>
        <Footer />
        <PlayerBar 
          currentEpisode={currentEpisode} 
          isPlaying={isPlaying} 
          onPlayPause={togglePlay} 
          onClose={closePlayer} 
        />
      </>
    );
  };

  return (
    <HashRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Layout><HomePage episodes={episodes} onPlay={playEpisode} isLoading={isLoading} /></Layout>} />
        <Route path="/artists" element={<Layout><ArtistsPage artists={artists} /></Layout>} />
        <Route path="/faq" element={<Layout><FaqPage /></Layout>} />
        <Route path="/kontakt" element={<Layout><ContactPage /></Layout>} />
        
        {/* Legal Routes */}
        <Route path="/impressum" element={
          <Layout>
            <SimplePage title="Impressum" content={<><p>Angaben gemäß § 5 TMG</p><p>Sound4Friends GbR<br/>Musterstraße 1<br/>10115 Berlin</p></>} />
          </Layout>
        } />
        <Route path="/datenschutz" element={
          <Layout>
            <SimplePage title="Datenschutzerklärung" content={<><p>Wir nehmen den Schutz Ihrer persönlichen Daten sehr ernst.</p></>} />
          </Layout>
        } />

        {/* Admin Routes */}
        <Route path="/admin" element={
          userRole === UserRole.ADMIN ? <Navigate to="/admin/dashboard" /> : <AdminLogin onLogin={login} />
        } />
        
        <Route path="/admin/dashboard" element={
          userRole === UserRole.ADMIN ? (
            <AdminDashboard 
              episodes={episodes} 
              artists={artists}
              onAddEpisode={addEpisode} 
              onUpdateEpisode={updateEpisode}
              onDeleteEpisode={deleteEpisode}
              onAddArtist={addArtist}
              onUpdateArtist={updateArtist}
              onDeleteArtist={deleteArtist}
              onLogout={logout} 
            />
          ) : (
            <Navigate to="/admin" />
          )
        } />

      </Routes>
    </HashRouter>
  );
};

export default App;