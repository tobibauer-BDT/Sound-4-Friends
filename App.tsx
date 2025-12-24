
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  Play, Pause, Menu, X, Instagram, Music, Rss, Mic2, 
  Mail, MapPin, Shield, CheckCircle, Trash2, PlusCircle, 
  LogOut, LayoutDashboard, Copy, SkipBack, SkipForward, Volume2, VolumeX,
  ExternalLink, Loader2, Download, Share2, Upload, FileAudio, Image as ImageIcon,
  Edit, BarChart3, Users, Save, AlertCircle, RefreshCw, FileWarning, ArrowLeft, ArrowUpDown, Eye
} from 'lucide-react';
import { Episode, Artist, FaqItem, UserRole, UploadFile } from './types';
import { INITIAL_EPISODES, ARTISTS as INITIAL_ARTISTS, FAQS, IMAGES } from './constants';

// --- COMPONENTS ---

// 1. Navigation
const Navbar = ({ userRole }: { userRole: UserRole }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const isAdmin = userRole === UserRole.ADMIN;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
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

  // Append Dashboard link for admins instead of replacing everything
  if (isAdmin) {
    navLinks.push({ name: 'Admin Dashboard', path: '/admin/dashboard' });
  }

  return (
    <nav 
      className={`fixed w-full z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-brand-dark/95 backdrop-blur-xl shadow-lg border-b border-white/5 py-2' 
          : 'bg-brand-dark/40 backdrop-blur-sm border-b border-transparent py-4 shadow-none'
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
                  className={`relative px-3 py-2 text-sm font-bold uppercase tracking-widest transition-all duration-300 group ${
                    location.pathname === link.path
                      ? 'text-brand-accent'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {link.name}
                  <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-brand-accent transform origin-left transition-transform duration-300 ${location.pathname === link.path ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
                </Link>
              ))}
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
        <div className="md:hidden bg-brand-card border-b border-gray-800 animate-fade-in shadow-2xl">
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
            <li><Link to="/" className="hover:text-brand-accent transition-colors flex items-center">Startseite</Link></li>
            <li><Link to="/artists" className="hover:text-brand-accent transition-colors flex items-center">Artists</Link></li>
            <li><Link to="/faq" className="hover:text-brand-accent transition-colors flex items-center">FAQ</Link></li>
            <li><Link to="/kontakt" className="hover:text-brand-accent transition-colors flex items-center">Kontakt</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-bold uppercase tracking-wider mb-6 text-sm">Social</h3>
          <div className="flex space-x-4">
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-brand-accent transition-all duration-300"><Instagram size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-brand-accent transition-all duration-300"><Music size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-brand-accent transition-all duration-300"><Mic2 size={20} /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-600 text-sm">
        <div>&copy; {new Date().getFullYear()} Sound4Friends. Alle Rechte vorbehalten.</div>
        <div className="flex space-x-6">
          <Link to="/impressum" className="hover:text-brand-accent transition-colors">Impressum</Link>
          <Link to="/datenschutz" className="hover:text-brand-accent transition-colors">Datenschutz</Link>
          <Link to="/admin" className="hover:text-brand-accent transition-colors font-bold uppercase text-[10px]">Admin-Login</Link>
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

  if (!currentEpisode) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full bg-brand-gray/95 backdrop-blur-lg border-t border-brand-accent/20 p-3 md:p-4 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.5)] animate-fade-in-up">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="hidden md:flex items-center space-x-4 w-1/4 truncate group">
          <div className="w-12 h-12 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0 shadow-lg relative">
             <img src={currentEpisode.imageUrl} alt="Cover" className={`w-full h-full object-cover ${isPlaying ? 'animate-pulse-slow' : ''}`} />
          </div>
          <div className="overflow-hidden">
            <h4 className="text-white font-bold text-sm truncate group-hover:text-brand-accent transition-colors">{currentEpisode.title}</h4>
            <p className="text-gray-400 text-xs truncate">{currentEpisode.description}</p>
          </div>
        </div>
        <div className="md:hidden flex items-center w-1/4 truncate">
            <h4 className="text-white font-bold text-sm truncate">{currentEpisode.title}</h4>
        </div>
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
          <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden cursor-pointer group" onClick={handleSeek}>
            <div className="bg-brand-accent h-full transition-all duration-100 relative group-hover:bg-brand-accent2 shadow-[0_0_10px_rgba(66,140,199,0.8)]" style={{ width: `${progress}%` }} />
          </div>
          <audio ref={audioRef} src={currentEpisode.audioUrl} onTimeUpdate={handleTimeUpdate} onEnded={() => onPlayPause()} />
        </div>
        <div className="w-1/4 flex items-center justify-end space-x-2 md:space-x-4">
           <div className="flex items-center space-x-2 group">
             <button onClick={() => setIsMuted(!isMuted)} className="text-gray-400 hover:text-white p-1">
                {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
             </button>
             <input type="range" min="0" max="1" step="0.01" value={isMuted ? 0 : volume} onChange={handleVolumeChange} className="hidden sm:block w-16 md:w-24 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
           </div>
           <button onClick={onClose} className="text-gray-500 hover:text-white p-2 transition-colors border-l border-white/10 ml-2 pl-4">
             <X size={20} />
           </button>
        </div>
      </div>
    </div>
  );
};

// 4. Hero Slider
const HeroSlider = () => {
  const slides = [
    { image: IMAGES.HERO_1, title: "EPISODE #028", subtitle: "OUT NOW • DEEP HOUSE" },
    { image: IMAGES.ARTISTS_BOTH, title: "SOUND4FRIENDS", subtitle: "ON TOUR • MEET THE CREW" },
    { image: IMAGES.HERO_2, title: "GUEST MIXES", subtitle: "LIVE • FROM THE STUDIO" }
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
        <div key={index} className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/20 to-transparent z-10" />
          <div className="absolute inset-0 bg-black/30 z-10 mix-blend-multiply" />
          <img src={slide.image} alt={slide.title} className={`w-full h-full object-cover object-center ${index === current ? 'animate-ken-burns' : ''}`} />
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-4 pb-12">
            <span className={`text-brand-accent font-bold tracking-[0.3em] text-xs md:text-sm mb-4 uppercase ${index === current ? 'animate-fade-in-up' : 'opacity-0'}`}>{slide.subtitle}</span>
            <h1 className={`text-6xl md:text-8xl font-black text-white italic tracking-tighter mb-8 drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)] ${index === current ? 'animate-fade-in-up' : 'opacity-0'} delay-100`}>{slide.title}</h1>
            <button className={`bg-white text-black font-bold uppercase tracking-widest px-8 py-3 hover:bg-brand-accent transition-colors duration-300 ${index === current ? 'animate-fade-in-up' : 'opacity-0'} delay-200`}>Jetzt anhören</button>
          </div>
        </div>
      ))}
      <div className="absolute bottom-8 left-0 w-full z-30 flex justify-center space-x-4">
        {slides.map((_, idx) => (
          <button key={idx} onClick={() => setCurrent(idx)} className={`h-1 transition-all duration-300 rounded-full ${idx === current ? 'bg-brand-accent w-12' : 'bg-white/30 w-6 hover:bg-white'}`} />
        ))}
      </div>
    </div>
  );
};

// --- PAGES ---

const HomePage = ({ episodes, onPlay, isLoading }: { episodes: Episode[], onPlay: (ep: Episode) => void, isLoading: boolean }) => {
  const [visibleCount, setVisibleCount] = useState(3);

  const handleShare = async (ep: Episode, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/#ep-${ep.id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: ep.title, text: `Hör dir "${ep.title}" auf Sound4Friends an!`, url: url });
      } catch (err) { console.log('Sharing failed', err); }
    } else {
      navigator.clipboard.writeText(url).then(() => alert(`Link kopiert!\n${url}`));
    }
  };

  const visibleEpisodes = episodes.slice(0, visibleCount);
  const hasMore = visibleCount < episodes.length;

  return (
    <div className="min-h-screen bg-brand-dark">
      <HeroSlider />
      <section className="py-24 px-4 max-w-4xl mx-auto text-center relative overflow-hidden animate-fade-in-up">
        <div className="absolute top-0 left-0 w-64 h-64 bg-brand-accent/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-brand-accent2/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none"></div>
        <h2 className="text-4xl md:text-5xl font-black text-white mb-8 italic tracking-tight uppercase">Sound<span className="text-brand-accent">4</span>Friends</h2>
        <p className="text-gray-400 text-lg md:text-xl leading-relaxed font-light mb-12">Dein ultimatives Ziel für elektronische Klänge. Wir kuratieren die besten Beats, von atmosphärischem Deep House bis zu treibendem Techno, direkt für deine Playlist.</p>
        <div className="flex flex-wrap justify-center gap-4">
           {['Spotify', 'Apple Podcasts', 'Amazon Music', 'SoundCloud'].map(platform => (
             <button key={platform} className="group px-6 py-3 rounded-full bg-white/5 border border-white/10 text-gray-300 hover:border-brand-accent hover:text-white transition-all flex items-center space-x-2">
               <Music size={16} className="group-hover:text-brand-accent transition-colors" />
               <span className="font-medium">{platform}</span>
             </button>
           ))}
        </div>
      </section>

      <section className="bg-brand-gray py-24 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-16">
            <div>
              <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase">Neueste Episoden</h3>
              <p className="text-gray-500 mt-2 text-sm uppercase tracking-widest">Frisch aus dem Studio</p>
            </div>
            <div className="hidden md:flex items-center text-xs font-mono text-gray-500">
              <span className={`w-2 h-2 rounded-full mr-2 ${isLoading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'}`}></span>
              {isLoading ? 'SYNC FEED...' : 'FEED AKTIV'}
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
                      <button onClick={() => onPlay(ep)} className="w-20 h-20 rounded-full bg-brand-accent text-black flex items-center justify-center transform scale-0 group-hover:scale-100 transition-transform duration-300 delay-100 hover:scale-110 shadow-[0_0_20px_rgba(66,140,199,0.6)]">
                        <Play size={40} fill="currentColor" className="ml-1" />
                      </button>
                    </div>
                    <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-xs text-white font-mono border border-white/10">{ep.duration}</div>
                    <button onClick={(e) => handleShare(ep, e)} className="absolute top-4 left-4 p-2 rounded-full bg-black/70 text-white backdrop-blur-md hover:bg-brand-accent hover:text-black transition-colors opacity-0 group-hover:opacity-100 duration-300 transform hover:scale-110" title="Teilen"><Share2 size={16} /></button>
                  </div>
                  <div className="p-8">
                    <div className="flex justify-between items-center mb-4">
                      <div className="text-brand-accent text-xs font-bold uppercase tracking-widest">{ep.date}</div>
                      <div className="text-gray-600 text-xs uppercase font-bold tracking-widest">#{ep.episodeNumber || ep.id.replace('ep-', '')}</div>
                    </div>
                    <h4 className="text-white font-bold text-xl mb-3 leading-tight group-hover:text-brand-accent transition-colors">{ep.title}</h4>
                    <p className="text-gray-400 text-sm line-clamp-2 mb-6 leading-relaxed">{ep.description}</p>
                    <div className="flex gap-2">
                        <button onClick={() => onPlay(ep)} className="flex-1 py-3 rounded border border-white/10 text-white text-sm font-bold uppercase tracking-wider hover:bg-white hover:text-black transition-all flex items-center justify-center group-hover:border-brand-accent/30">Play</button>
                        <button onClick={(e) => handleShare(ep, e)} className="px-4 py-3 rounded border border-white/10 text-gray-400 hover:text-white hover:border-brand-accent transition-all" title="Teilen"><Share2 size={18} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {hasMore && (
            <div className="mt-20 text-center animate-fade-in">
               <button 
                 onClick={() => setVisibleCount(prev => prev + 3)}
                 className="group px-10 py-4 bg-transparent border-2 border-brand-accent/30 text-brand-accent rounded-full text-sm font-black uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-black hover:border-brand-accent transition-all duration-300 shadow-[0_0_20px_rgba(66,140,199,0.1)] hover:shadow-[0_0_40px_rgba(66,140,199,0.3)] inline-flex items-center"
               >
                 Mehr Episoden <ExternalLink size={16} className="ml-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
               </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const ArtistsPage = ({ artists }: { artists: Artist[] }) => (
  <div className="pt-32 pb-20 px-4 min-h-screen bg-brand-dark">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-5xl md:text-7xl font-black text-white italic mb-20 text-center tracking-tighter animate-fade-in-up uppercase">The <span className="text-brand-accent">Artists</span></h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
        {artists.map(artist => (
          <div key={artist.id} className="relative group perspective animate-fade-in-up">
            <div className="absolute -inset-2 bg-gradient-to-r from-brand-accent to-brand-accent2 rounded-2xl blur-lg opacity-20 group-hover:opacity-60 transition duration-500"></div>
            <div className="relative bg-brand-card rounded-xl overflow-hidden border border-white/10 transform transition-transform duration-500 hover:-translate-y-2">
              <div className="aspect-w-16 aspect-h-9 h-96 overflow-hidden bg-gray-900">
                <img src={artist.image} alt={artist.name} className="w-full h-full object-cover object-top grayscale group-hover:grayscale-0 transition-all duration-700" />
              </div>
              <div className="p-8 relative">
                <div className="absolute top-0 right-0 -mt-8 mr-8 w-16 h-16 bg-brand-accent text-black rounded-full flex items-center justify-center font-black text-2xl shadow-lg transform rotate-12 group-hover:rotate-0 transition-transform">{artist.name.charAt(0)}</div>
                <h2 className="text-3xl font-black text-white italic mb-2">{artist.name}</h2>
                <p className="text-brand-accent font-mono text-sm uppercase tracking-widest mb-6">{artist.role}</p>
                <p className="text-gray-400 leading-relaxed mb-8">{artist.bio}</p>
                <div className="flex space-x-4">
                   <button className="p-3 rounded-full bg-white/5 text-gray-400 hover:text-white hover:bg-brand-accent transition-all"><Instagram size={20}/></button>
                   <button className="p-3 rounded-full bg-white/5 text-gray-400 hover:text-white hover:bg-brand-accent transition-all"><Music size={20}/></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const FaqPage = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div className="pt-32 pb-20 px-4 min-h-screen bg-brand-dark">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-5xl font-black text-white italic mb-16 text-center tracking-tighter animate-fade-in-up uppercase">FAQ</h1>
        <div className="space-y-4 animate-fade-in-up">
          {FAQS.map((faq, idx) => (
            <div key={idx} className={`bg-brand-card rounded-lg overflow-hidden border ${openIndex === idx ? 'border-brand-accent/50' : 'border-white/5'} transition-all`}>
              <button className="w-full p-6 text-left flex justify-between items-center focus:outline-none" onClick={() => setOpenIndex(openIndex === idx ? null : idx)}>
                <span className={`text-lg font-bold ${openIndex === idx ? 'text-brand-accent' : 'text-white'}`}>{faq.question}</span>
                <span className={`transform transition-transform duration-300 ${openIndex === idx ? 'rotate-180' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${openIndex === idx ? 'bg-brand-accent text-black' : 'bg-white/5 text-gray-400'}`}>▼</div>
                </span>
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openIndex === idx ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="p-6 pt-0 text-gray-400 leading-relaxed border-t border-white/5 mt-2">{faq.answer}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ContactPage = () => {
  const [status, setStatus] = useState<'idle' | 'success'>('idle');
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedPrivacy) return;
    setStatus('success');
    setTimeout(() => setStatus('idle'), 3000);
  };
  return (
    <div className="pt-32 pb-20 px-4 min-h-screen bg-brand-dark">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div className="flex flex-col justify-center animate-fade-in-up">
          <h1 className="text-6xl font-black text-white italic mb-8 tracking-tighter uppercase">Kontakt <span className="text-brand-accent">aufnehmen</span></h1>
          <p className="text-gray-400 text-lg mb-12 leading-relaxed max-w-md">Du hast Fragen, Feedback oder möchtest uns buchen? Wir sind immer offen für neue Projekte und Kooperationen.</p>
          <div className="space-y-8">
            <div className="flex items-center space-x-6 group">
              <div className="w-16 h-16 rounded-2xl bg-brand-card border border-white/10 flex items-center justify-center text-brand-accent group-hover:border-brand-accent transition-colors shadow-lg"><Mail size={28} /></div>
              <div>
                <div className="text-gray-500 text-xs uppercase tracking-widest mb-1">Email Uns</div>
                <div className="text-white font-bold text-lg">info@sound4friends.de</div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-brand-card p-10 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden animate-fade-in-up delay-100">
          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
             <div>
                <label className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-2">Name</label>
                <input required type="text" className="w-full bg-black/40 border border-white/10 rounded-lg p-4 text-white focus:border-brand-accent focus:outline-none placeholder-gray-700" placeholder="Dein Name" />
              </div>
              <div>
                <label className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-2">Email</label>
                <input required type="email" className="w-full bg-black/40 border border-white/10 rounded-lg p-4 text-white focus:border-brand-accent focus:outline-none placeholder-gray-700" placeholder="deine@email.de" />
              </div>
              <div>
                <label className="block text-gray-500 text-xs uppercase font-bold tracking-wider mb-2">Nachricht</label>
                <textarea required className="w-full bg-black/40 border border-white/10 rounded-lg p-4 text-white h-32 focus:border-brand-accent focus:outline-none placeholder-gray-700" placeholder="Deine Nachricht..." />
              </div>
            <div className="flex items-start">
               <div className="flex items-center h-5">
                 <input id="privacy" type="checkbox" required checked={acceptedPrivacy} onChange={(e) => setAcceptedPrivacy(e.target.checked)} className="w-4 h-4 border border-gray-600 rounded bg-black/40 text-brand-accent accent-brand-accent cursor-pointer" />
               </div>
               <div className="ml-3 text-xs leading-5 text-gray-400">
                 <label htmlFor="privacy" className="font-medium text-gray-300 cursor-pointer uppercase tracking-tighter">Datenschutz Zustimmung</label>
                 <p className="mt-1">Ich habe die <Link to="/datenschutz" className="text-brand-accent hover:underline">Datenschutzerklärung</Link> zur Kenntnis genommen.</p>
               </div>
            </div>
            <button type="submit" disabled={!acceptedPrivacy} className={`w-full font-bold uppercase tracking-wider py-5 rounded-lg transition-all flex justify-center items-center shadow-lg ${status === 'success' ? 'bg-green-500 text-white' : !acceptedPrivacy ? 'bg-gray-700 text-gray-400 cursor-not-allowed' : 'bg-white text-black hover:bg-brand-accent'}`}>
               {status === 'success' ? <CheckCircle className="mr-2" /> : 'Nachricht Senden'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const SimplePage = ({ title, content }: { title: string, content: React.ReactNode }) => (
  <div className="pt-32 pb-20 px-4 min-h-screen bg-brand-dark animate-fade-in-up">
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8 border-b border-gray-800 pb-4 uppercase italic tracking-tighter">{title}</h1>
      <div className="prose prose-invert prose-lg text-gray-400">{content}</div>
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
    if (username === 'admin' && password === 'password') onLogin();
    else setError(true);
  };
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4 animate-fade-in">
      <Link to="/" className="mb-12 text-gray-500 hover:text-white flex items-center gap-2 text-sm uppercase font-bold tracking-widest transition-colors"><ArrowLeft size={16}/> Zurück zur Startseite</Link>
      <div className="max-w-md w-full bg-brand-gray p-8 rounded-xl border border-gray-800 shadow-2xl animate-fade-in-up">
        <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-white italic uppercase tracking-widest">Admin Access</h2>
            <p className="text-gray-500 text-[10px] mt-2 font-mono uppercase">Sound4Friends Content Management</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <div><label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Benutzername</label><input type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full mt-2 p-3 bg-black border border-gray-700 text-white rounded focus:border-brand-accent focus:outline-none" /></div>
          <div><label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Passwort</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full mt-2 p-3 bg-black border border-gray-700 text-white rounded focus:border-brand-accent focus:outline-none" /></div>
          {error && <div className="text-red-500 text-xs font-bold uppercase tracking-tighter">Ungültige Zugangsdaten</div>}
          <button type="submit" className="w-full bg-brand-accent text-black font-bold py-4 rounded-lg hover:bg-white transition-all transform hover:scale-[1.02]">LOGIN</button>
        </form>
      </div>
    </div>
  );
};

const FileUploader = ({ onUpload, type, folder }: { onUpload: (url: string) => void, type: 'image' | 'audio', folder: string }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const simulateUpload = (file: File) => {
    setStatus('uploading'); setProgress(0); setErrorMessage(null);
    if (type === 'image' && !file.type.startsWith('image/')) { setStatus('error'); setErrorMessage('Bilddatei erforderlich'); return; }
    if (type === 'audio' && !file.type.startsWith('audio/')) { setStatus('error'); setErrorMessage('Audiodatei erforderlich'); return; }
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 15;
      if (currentProgress >= 100) {
        clearInterval(interval);
        if (Math.random() > 0.98) { setStatus('error'); setErrorMessage('Upload fehlgeschlagen'); }
        else { onUpload(URL.createObjectURL(file)); setProgress(100); setStatus('success'); }
      } else setProgress(Math.min(currentProgress, 99));
    }, 200);
  };
  return (
    <div 
      className={`border-2 border-dashed rounded-lg p-8 text-center transition-all relative overflow-hidden group ${status === 'error' ? 'border-red-500 bg-red-500/5' : status === 'success' ? 'border-green-500 bg-green-500/5' : isDragging ? 'border-brand-accent bg-brand-accent/10' : 'border-gray-700 hover:border-gray-500 bg-black'}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files[0]) simulateUpload(e.dataTransfer.files[0]); }} onClick={() => status !== 'uploading' && document.getElementById(`file-input-${folder}`)?.click()}
    >
      <input id={`file-input-${folder}`} type="file" className="hidden" onChange={(e) => e.target.files?.[0] && simulateUpload(e.target.files[0])} />
      {status === 'idle' && (
        <>{type === 'image' ? <ImageIcon className="mx-auto mb-4 text-gray-400" size={32} /> : <FileAudio className="mx-auto mb-4 text-gray-400" size={32} />}<div className="text-sm font-bold text-white mb-1">Drag & Drop {type}</div><div className="text-xs font-mono text-brand-accent">{folder}</div></>
      )}
      {status === 'uploading' && <div className="flex flex-col items-center"><Loader2 className="animate-spin text-brand-accent mb-3" size={32} /><div className="w-full max-w-[200px] bg-gray-800 rounded-full h-2 mb-2 overflow-hidden"><div className="bg-brand-accent h-full transition-all" style={{ width: `${progress}%` }}></div></div></div>}
      {status === 'error' && <div className="text-red-500 text-sm font-bold">{errorMessage}</div>}
      {status === 'success' && <div className="text-green-500 text-sm font-bold"><CheckCircle className="mx-auto mb-2" /> Hochgeladen!</div>}
    </div>
  );
};

const AdminDashboard = ({ 
  episodes, artists, onAddEpisode, onUpdateEpisode, onDeleteEpisode, onAddArtist, onUpdateArtist, onDeleteArtist, onLogout 
}: { 
  episodes: Episode[], artists: Artist[], onAddEpisode: (ep: Episode) => void, onUpdateEpisode: (ep: Episode) => void, onDeleteEpisode: (id: string) => void, onAddArtist: (a: Artist) => void, onUpdateArtist: (a: Artist) => void, onDeleteArtist: (id: string) => void, onLogout: () => void 
}) => {
  const [view, setView] = useState<'dashboard' | 'episodes' | 'artists' | 'rss'>('dashboard');
  const [sortConfig, setSortConfig] = useState<{ key: 'date' | 'title' | 'episodeNumber', direction: 'asc' | 'desc' }>({ key: 'date', direction: 'desc' });
  const [editingEpId, setEditingEpId] = useState<string | null>(null);
  const [epForm, setEpForm] = useState<Partial<Episode>>({ title: '', description: '', audioUrl: '', date: new Date().toISOString().split('T')[0], duration: '', season: 1, episodeNumber: episodes.length + 1, episodeType: 'full', explicit: false, author: 'Sound4Friends' });
  const [editingArtistId, setEditingArtistId] = useState<string | null>(null);
  const [artistForm, setArtistForm] = useState<Partial<Artist>>({ name: '', role: '', bio: '', image: '' });
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const handleSort = (key: 'date' | 'title' | 'episodeNumber') => {
    const direction = sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    setSortConfig({ key, direction });
  };

  const sortedEpisodes = [...episodes].sort((a, b) => {
    let comparison = 0;
    if (sortConfig.key === 'title') comparison = a.title.localeCompare(b.title);
    else if (sortConfig.key === 'date') comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
    else if (sortConfig.key === 'episodeNumber') comparison = (a.episodeNumber || 0) - (b.episodeNumber || 0);
    return sortConfig.direction === 'asc' ? comparison : -comparison;
  });

  const handleEpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: Episode = { ...epForm as Episode, id: editingEpId || `ep-${Date.now()}` };
    if (editingEpId) onUpdateEpisode(data); else onAddEpisode(data);
    setEditingEpId(null); setEpForm({ title: '', description: '', audioUrl: '', date: '', duration: '', season: 1, episodeNumber: 0, episodeType: 'full', explicit: false, author: 'Sound4Friends' });
    setView('episodes');
  };

  const handleArtistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: Artist = { ...artistForm as Artist, id: editingArtistId || `art-${Date.now()}` };
    if (editingArtistId) onUpdateArtist(data); else onAddArtist(data);
    setEditingArtistId(null); setArtistForm({ name: '', role: '', bio: '', image: '' });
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
  <lastBuildDate>${buildDate}</lastBuildDate>
  <itunes:author>Sound4Friends Crew</itunes:author>
  <itunes:explicit>no</itunes:explicit>
  <itunes:type>episodic</itunes:type>
  <itunes:image href="${IMAGES.LOGO_SQUARE}"/>
  ${episodes.map(ep => `<item>
    <title><![CDATA[${ep.title}]]></title>
    <description><![CDATA[${ep.description}]]></description>
    <pubDate>${new Date(ep.date).toUTCString()}</pubDate>
    <enclosure url="${ep.audioUrl}" type="audio/mpeg" length="0" />
    <itunes:duration>${ep.duration}</itunes:duration>
    <itunes:episode>${ep.episodeNumber}</itunes:episode>
  </item>`).join('')}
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
      <div className="w-64 bg-brand-gray border-r border-gray-800 p-6 hidden md:block">
        <h2 className="text-white font-black italic mb-10 uppercase tracking-widest text-xs">Admin Panel</h2>
        <Link to="/" className="flex items-center text-gray-400 hover:text-white mb-8 transition-colors text-[10px] font-bold uppercase tracking-wider group">
          <ArrowLeft size={14} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Zur Website
        </Link>
        <nav className="space-y-4">
          <button onClick={() => setView('dashboard')} className={`w-full text-left p-3 rounded-lg flex items-center transition-all ${view === 'dashboard' ? 'bg-brand-accent text-black font-bold' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><BarChart3 size={18} className="mr-3" /> Statistik</button>
          <button onClick={() => setView('episodes')} className={`w-full text-left p-3 rounded-lg flex items-center transition-all ${view === 'episodes' ? 'bg-brand-accent text-black font-bold' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><LayoutDashboard size={18} className="mr-3" /> Episoden</button>
          <button onClick={() => setView('artists')} className={`w-full text-left p-3 rounded-lg flex items-center transition-all ${view === 'artists' ? 'bg-brand-accent text-black font-bold' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Users size={18} className="mr-3" /> Artists</button>
          <button onClick={() => setView('rss')} className={`w-full text-left p-3 rounded-lg flex items-center transition-all ${view === 'rss' ? 'bg-brand-accent text-black font-bold' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Rss size={18} className="mr-3" /> RSS Feed</button>
        </nav>
        <button onClick={onLogout} className="mt-20 flex items-center text-red-500 hover:text-red-400 text-xs uppercase font-bold tracking-widest px-3"><LogOut size={16} className="mr-2" /> Logout</button>
      </div>
      <div className="flex-1 p-8 overflow-y-auto">
        {view === 'dashboard' && (
           <div className="animate-fade-in-up">
              <h1 className="text-3xl font-black text-white mb-8 uppercase italic tracking-tighter">Statistik</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                  <div className="bg-brand-gray p-6 rounded-xl border border-gray-800 shadow-xl"><div className="text-gray-500 text-xs uppercase font-bold tracking-widest mb-2">Total Plays</div><div className="text-4xl font-black text-white">{episodes.reduce((acc, curr) => acc + (curr.playCount || 0), 0)}</div></div>
                  <div className="bg-brand-gray p-6 rounded-xl border border-gray-800 shadow-xl"><div className="text-gray-500 text-xs uppercase font-bold tracking-widest mb-2">Total Episoden</div><div className="text-4xl font-black text-brand-accent">{episodes.length}</div></div>
              </div>
           </div>
        )}
        {view === 'episodes' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-fade-in-up">
            <div>
               <h1 className="text-3xl font-black text-white mb-8 uppercase italic tracking-tighter">Manager</h1>
               <div className="space-y-4">
                  <button onClick={() => { setEditingEpId(null); setEpForm({ title: '', description: '', audioUrl: '', date: '', duration: '', season: 1, episodeNumber: episodes.length + 1 }); }} className="w-full py-4 bg-brand-accent/10 border border-brand-accent/50 text-brand-accent rounded-xl mb-4 font-black uppercase tracking-widest hover:bg-brand-accent hover:text-black transition-all">+ Neue Episode</button>
                  <div className="flex items-center space-x-2 mb-4 p-2 bg-black/20 rounded-lg border border-white/5 overflow-x-auto text-[10px] uppercase font-bold">
                    {['date', 'title', 'episodeNumber'].map(k => (
                      <button key={k} onClick={() => handleSort(k as any)} className={`px-3 py-2 rounded transition-colors ${sortConfig.key === k ? 'bg-brand-accent text-black' : 'bg-white/5 text-gray-400'}`}>{k} {sortConfig.key === k && (sortConfig.direction === 'asc' ? '↑' : '↓')}</button>
                    ))}
                  </div>
                  {sortedEpisodes.map(ep => (
                    <div key={ep.id} className="bg-brand-gray p-4 rounded-xl border border-gray-800 flex justify-between items-center hover:border-brand-accent/30 transition shadow-lg">
                      <div className="flex items-center"><img src={ep.imageUrl} className="w-12 h-12 rounded mr-4 object-cover border border-white/10" alt="" /><div><div className="text-brand-accent text-[10px] font-bold">#{ep.episodeNumber}</div><div className="text-white font-bold">{ep.title}</div></div></div>
                      <div className="flex space-x-2">
                        <button onClick={() => { setEditingEpId(ep.id); setEpForm(ep); }} className="p-2 text-gray-400 hover:text-white bg-black rounded-lg transition-colors"><Edit size={16}/></button>
                        <button onClick={() => window.confirm(`Episode "${ep.title}" löschen?`) && onDeleteEpisode(ep.id)} className="p-2 text-gray-400 hover:text-red-500 bg-black rounded-lg transition-colors"><Trash2 size={16}/></button>
                      </div>
                    </div>
                  ))}
               </div>
            </div>
            <form onSubmit={handleEpSubmit} className="bg-brand-gray p-8 rounded-2xl border border-gray-800 space-y-6 shadow-2xl">
                <div className="grid grid-cols-2 gap-4"><FileUploader type="image" folder="/Uploads/images" onUpload={u => setEpForm({...epForm, imageUrl: u})} /><FileUploader type="audio" folder="/Uploads/audio" onUpload={u => setEpForm({...epForm, audioUrl: u})} /></div>
                <input required placeholder="Titel der Folge" value={epForm.title} onChange={e => setEpForm({...epForm, title: e.target.value})} className="w-full bg-black border border-gray-700 p-4 rounded-lg text-white focus:border-brand-accent focus:outline-none" />
                <textarea placeholder="Kurze Beschreibung für Apple/Spotify" value={epForm.description} onChange={e => setEpForm({...epForm, description: e.target.value})} className="w-full bg-black border border-gray-700 p-4 rounded-lg text-white h-32 focus:border-brand-accent focus:outline-none" />
                <div className="grid grid-cols-2 gap-4"><input type="date" value={epForm.date} onChange={e => setEpForm({...epForm, date: e.target.value})} className="w-full bg-black border border-gray-700 p-4 rounded-lg text-white" /><input placeholder="Dauer (z.B. 58:20)" value={epForm.duration} onChange={e => setEpForm({...epForm, duration: e.target.value})} className="w-full bg-black border border-gray-700 p-4 rounded-lg text-white" /></div>
                <button type="submit" className="bg-brand-accent w-full py-5 rounded-xl font-black uppercase tracking-widest text-black hover:bg-white transition-all transform hover:scale-[1.01] shadow-xl flex justify-center items-center"><Save className="mr-2" size={20} /> Speichern</button>
            </form>
          </div>
        )}
        {view === 'artists' && (
           <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-fade-in-up">
             <div><h1 className="text-3xl font-black text-white mb-8 uppercase italic tracking-tighter">Artists</h1>{artists.map(art => <div key={art.id} className="bg-brand-gray p-4 rounded-xl border border-gray-800 mb-2 flex justify-between shadow-md"><div className="flex items-center"><img src={art.image} className="w-12 h-12 rounded-full mr-4 object-cover border border-white/10" /><div className="text-white font-bold">{art.name}</div></div><button onClick={() => window.confirm(`Artist "${art.name}" löschen?`) && onDeleteArtist(art.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={16}/></button></div>)}</div>
             <form onSubmit={handleArtistSubmit} className="bg-brand-gray p-8 rounded-2xl border border-gray-800 space-y-6 shadow-2xl"><FileUploader type="image" folder="/Uploads/artists" onUpload={u => setArtistForm({...artistForm, image: u})} /><input required placeholder="Künstler Name" value={artistForm.name} onChange={e => setArtistForm({...artistForm, name: e.target.value})} className="w-full bg-black border border-gray-700 p-4 rounded-lg text-white focus:border-brand-accent focus:outline-none" /><button type="submit" className="bg-brand-accent w-full py-5 rounded-xl font-black uppercase tracking-widest text-black">Artist Speichern</button></form>
           </div>
        )}
        {view === 'rss' && (
          <div className="animate-fade-in-up">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-black text-white uppercase italic tracking-tighter">RSS Feed</h1>
              <div className="flex space-x-4">
                <button onClick={() => setIsPreviewOpen(true)} className="bg-brand-gray hover:bg-gray-800 border border-white/10 text-white px-4 py-2 rounded-lg font-bold flex items-center transition-all"><Eye size={18} className="mr-2" /> Vorschau</button>
                <button onClick={downloadFeed} className="bg-brand-accent hover:bg-brand-accent/80 text-black px-4 py-2 rounded-lg font-bold flex items-center transition-all shadow-lg"><Download size={18} className="mr-2" /> Herunterladen</button>
              </div>
            </div>
            
            <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 relative group shadow-2xl">
               <button onClick={() => { navigator.clipboard.writeText(generateRSS()); alert("XML kopiert!"); }} className="absolute top-4 right-4 text-brand-accent hover:text-white flex items-center text-[10px] uppercase font-black opacity-0 group-hover:opacity-100 transition-opacity"><Copy size={16} className="mr-2" /> XML Kopieren</button>
               <pre className="bg-gray-900 p-6 rounded text-xs text-gray-500 overflow-auto max-h-[60vh] font-mono leading-relaxed whitespace-pre-wrap">{generateRSS()}</pre>
            </div>

            {/* RSS PREVIEW MODAL */}
            {isPreviewOpen && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
                <div className="bg-brand-gray w-full max-w-4xl max-h-[90vh] rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col">
                  <div className="p-8 border-b border-white/5 flex items-center justify-between bg-black/30">
                    <h2 className="text-2xl font-black text-white italic uppercase tracking-widest flex items-center"><Rss size={24} className="mr-4 text-brand-accent" /> Feed Inhalts-Vorschau</h2>
                    <button onClick={() => setIsPreviewOpen(false)} className="p-2 text-gray-400 hover:text-white transition-all transform hover:rotate-90"><X size={32} /></button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-8 space-y-6">
                    <div className="p-6 bg-brand-accent/5 rounded-2xl border border-brand-accent/20 flex gap-6">
                       <img src={IMAGES.LOGO_SQUARE} className="w-20 h-20 rounded-xl shadow-lg" alt="Cover" />
                       <div>
                          <div className="text-white font-black text-xl mb-1 uppercase tracking-tighter italic">Sound4Friends Podcast</div>
                          <div className="text-gray-500 text-xs font-mono">DE | Episodic | No Explicit</div>
                       </div>
                    </div>
                    <div className="space-y-3">
                      {episodes.map(ep => (
                        <div key={ep.id} className="p-5 bg-black rounded-xl border border-white/5">
                           <h4 className="text-white font-bold mb-3">{ep.title}</h4>
                           <div className="grid grid-cols-2 gap-4 text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                             <div>pubDate: <span className="text-gray-300">{new Date(ep.date).toUTCString()}</span></div>
                             <div>Duration: <span className="text-gray-300">{ep.duration}</span></div>
                             <div className="col-span-2 truncate">Audio: <span className="text-brand-accent">{ep.audioUrl}</span></div>
                           </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-8 bg-black/20 border-t border-white/5 flex justify-end">
                    <button onClick={() => setIsPreviewOpen(false)} className="px-10 py-3 bg-white text-black font-black uppercase text-xs tracking-[0.2em] hover:bg-brand-accent transition-colors rounded-full shadow-lg">Schließen</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// --- MAIN APP COMPONENT ---

const App = () => {
  const [userRole, setUserRole] = useState<UserRole>(UserRole.GUEST);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await new Promise(r => setTimeout(r, 800));
      const savedEp = localStorage.getItem('s4f_episodes');
      const savedArt = localStorage.getItem('s4f_artists');
      if (savedEp) setEpisodes(JSON.parse(savedEp));
      else setEpisodes(INITIAL_EPISODES.map(e => ({ ...e, playCount: Math.floor(Math.random() * 500) + 50, episodeNumber: parseInt(e.id.replace('ep-', '')) })));
      if (savedArt) setArtists(JSON.parse(savedArt)); else setArtists(INITIAL_ARTISTS);
      setIsLoading(false);
    };
    loadData();
  }, []);

  useEffect(() => {
    if (!isLoading) {
       localStorage.setItem('s4f_episodes', JSON.stringify(episodes));
       localStorage.setItem('s4f_artists', JSON.stringify(artists));
    }
  }, [episodes, artists, isLoading]);

  const playEpisode = (ep: Episode) => {
    if (currentEpisode?.id === ep.id) setIsPlaying(!isPlaying);
    else { setCurrentEpisode(ep); setIsPlaying(true); setEpisodes(prev => prev.map(e => e.id === ep.id ? { ...e, playCount: (e.playCount || 0) + 1 } : e)); }
  };

  const Layout = ({ children }: { children?: React.ReactNode }) => (
    <>
      <Navbar userRole={userRole} />
      <div className="animate-fade-in">{children}</div>
      <Footer />
      <PlayerBar currentEpisode={currentEpisode} isPlaying={isPlaying} onPlayPause={() => setIsPlaying(!isPlaying)} onClose={() => { setIsPlaying(false); setCurrentEpisode(null); }} />
    </>
  );

  return (
    <HashRouter>
      <Routes>
        {/* PUBLIC ROUTES - Root always goes to Home */}
        <Route path="/" element={<Layout><HomePage episodes={episodes} onPlay={playEpisode} isLoading={isLoading} /></Layout>} />
        <Route path="/artists" element={<Layout><ArtistsPage artists={artists} /></Layout>} />
        <Route path="/faq" element={<Layout><FaqPage /></Layout>} />
        <Route path="/kontakt" element={<Layout><ContactPage /></Layout>} />
        <Route path="/impressum" element={<Layout><SimplePage title="Impressum" content={<><p>Sound4Friends GbR<br/>Musterstraße 1<br/>10115 Berlin</p></>} /></Layout>} />
        <Route path="/datenschutz" element={<Layout><SimplePage title="Datenschutz" content={<><p>Wir schützen Ihre Daten gemäß DSGVO.</p></>} /></Layout>} />
        
        {/* ADMIN ROUTES */}
        <Route path="/admin" element={userRole === UserRole.ADMIN ? <Navigate to="/admin/dashboard" /> : <AdminLogin onLogin={() => setUserRole(UserRole.ADMIN)} />} />
        <Route path="/admin/dashboard" element={userRole === UserRole.ADMIN ? <AdminDashboard episodes={episodes} artists={artists} onAddEpisode={e => setEpisodes([e, ...episodes])} onUpdateEpisode={u => setEpisodes(episodes.map(e => e.id === u.id ? u : e))} onDeleteEpisode={id => setEpisodes(episodes.filter(e => e.id !== id))} onAddArtist={a => setArtists([...artists, a])} onUpdateArtist={u => setArtists(artists.map(a => a.id === u.id ? u : a))} onDeleteArtist={id => setArtists(artists.filter(a => a.id !== id))} onLogout={() => setUserRole(UserRole.GUEST)} /> : <Navigate to="/admin" />} />
        
        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
