
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  Play, Pause, Menu, X, Instagram, Music, Rss, Mic2, 
  Mail, CheckCircle, Trash2, LogOut, LayoutDashboard, Copy, 
  SkipBack, SkipForward, Volume2, VolumeX, ExternalLink, 
  Loader2, Download, Share2, Edit, BarChart3, Users, 
  Save, ArrowLeft, Eye, Repeat, Repeat1, Square, Settings,
  Type as FontIcon, Calendar, Clock, Image as ImageIcon, Music2, AlertCircle,
  FileCode, Terminal, ChevronRight, UploadCloud, FileAudio, FileWarning,
  UserPlus, UserCog, Camera, BarChart, TrendingUp, CalendarDays, Activity,
  Globe, Search, Info, AlertTriangle, ShieldCheck, RefreshCw, Sparkles
} from 'lucide-react';
import { Episode, Artist, FaqItem, UserRole, SeoSettings } from './types';
import { INITIAL_EPISODES, ARTISTS as INITIAL_ARTISTS, FAQS, IMAGES } from './constants';

// --- DATABASE SIMULATION LAYER (SQL PREP) ---
const DB_KEYS = {
  EPISODES: 's4f_episodes',
  ARTISTS: 's4f_artists',
  SEO: 's4f_seo_settings'
};

// CONFIG: Hier deine n8n Webhook URL eintragen
const N8N_WEBHOOK_URL = "https://n8n.your-domain.com/webhook/seo-optimization";

const mockDelay = (ms = 800) => new Promise(resolve => setTimeout(resolve, ms));

const api = {
  getEpisodes: async (): Promise<Episode[]> => {
    await mockDelay(500);
    const stored = localStorage.getItem(DB_KEYS.EPISODES);
    return stored ? JSON.parse(stored) : INITIAL_EPISODES;
  },
  saveEpisode: async (episode: Episode, isNew: boolean): Promise<Episode[]> => {
    await mockDelay(1000);
    const current = await api.getEpisodes();
    let updated;
    if (isNew) {
      updated = [episode, ...current];
    } else {
      updated = current.map(e => e.id === episode.id ? episode : e);
    }
    localStorage.setItem(DB_KEYS.EPISODES, JSON.stringify(updated));
    return updated;
  },
  deleteEpisode: async (id: string): Promise<Episode[]> => {
    await mockDelay(800);
    const current = await api.getEpisodes();
    const updated = current.filter(e => e.id !== id);
    localStorage.setItem(DB_KEYS.EPISODES, JSON.stringify(updated));
    return updated;
  },
  getArtists: async (): Promise<Artist[]> => {
    await mockDelay(400);
    const stored = localStorage.getItem(DB_KEYS.ARTISTS);
    return stored ? JSON.parse(stored) : INITIAL_ARTISTS;
  },
  saveArtist: async (artist: Artist, isNew: boolean): Promise<Artist[]> => {
    await mockDelay(1000);
    const current = await api.getArtists();
    let updated;
    if (isNew) {
      updated = [artist, ...current];
    } else {
      updated = current.map(a => a.id === artist.id ? artist : a);
    }
    localStorage.setItem(DB_KEYS.ARTISTS, JSON.stringify(updated));
    return updated;
  },
  deleteArtist: async (id: string): Promise<Artist[]> => {
    await mockDelay(800);
    const current = await api.getArtists();
    const updated = current.filter(a => a.id !== id);
    localStorage.setItem(DB_KEYS.ARTISTS, JSON.stringify(updated));
    return updated;
  },
  getSeo: async (): Promise<SeoSettings> => {
    await mockDelay(300);
    const stored = localStorage.getItem(DB_KEYS.SEO);
    return stored ? JSON.parse(stored) : {
      title: 'Sound4Friends – Der Podcast',
      description: 'Der Podcast für elektronische Musik. Jeden Monat neu, direkt aus dem Club in deine Ohren.',
      keywords: 'Podcast, Techno, House, Berlin, Nightlife',
      mainCoverUrl: IMAGES.LOGO_SQUARE,
      ogTitle: 'Sound4Friends – Der Podcast',
      ogDescription: 'Der Podcast für elektronische Musik. Jeden Monat neu, direkt aus dem Club in deine Ohren.',
      ogImageUrl: IMAGES.LOGO_SQUARE
    };
  },
  saveSeo: async (settings: SeoSettings): Promise<SeoSettings> => {
    await mockDelay(1200);
    localStorage.setItem(DB_KEYS.SEO, JSON.stringify(settings));
    return settings;
  },
  // AI Helper: Calls n8n webhook
  generateAiSeo: async (field: string, currentContent: string): Promise<string> => {
    // In Production: Uncomment the fetch call below and remove the simulation block
    /*
    try {
      const response = await fetch(N8N_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ field, content: currentContent })
      });
      const data = await response.json();
      return data.result || currentContent;
    } catch (error) {
      console.error("AI Webhook Error:", error);
      return currentContent; 
    }
    */

    // SIMULATION (Remove this when connecting real n8n)
    await mockDelay(1500);
    const suggestions: Record<string, string> = {
      title: "Sound4Friends – Dein ultimativer Techno & House Podcast aus Berlin",
      description: "Tauche ein in die pulsierende Welt von Sound4Friends. Monatliche DJ-Sets, exklusive Interviews und die heißesten Deep House Tracks direkt aus dem Underground.",
      keywords: "Techno Podcast, Deep House Berlin, DJ Sets, Electronic Music, Club Culture, Sound4Friends, Underground Music",
      ogTitle: "Jetzt hören: Neue Deep House Vibes bei Sound4Friends",
      ogDescription: "Verpasse nicht die neuste Folge! Exklusive Sets und News aus der Szene. Klick hier für den ultimativen Sound.",
    };
    return suggestions[field] || (currentContent + " (AI Optimized)");
  }
};

// --- HELPERS ---
const formatTime = (seconds: number) => {
  if (isNaN(seconds)) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const generateRSSFeed = (episodes: Episode[]) => {
  const baseUrl = window.location.origin;
  const items = episodes.map(ep => `
    <item>
      <title>${ep.title}</title>
      <description>${ep.description}</description>
      <pubDate>${new Date(ep.date).toUTCString()}</pubDate>
      <enclosure url="${ep.audioUrl}" length="0" type="audio/mpeg"/>
      <itunes:duration>${ep.duration}</itunes:duration>
      <itunes:image href="${ep.imageUrl}"/>
      <itunes:season>${ep.season || 1}</itunes:season>
      <itunes:episode>${ep.episodeNumber || 1}</itunes:episode>
      <itunes:episodeType>${ep.episodeType || 'full'}</itunes:episodeType>
      <itunes:explicit>${ep.explicit ? 'yes' : 'no'}</itunes:explicit>
      <itunes:author>${ep.author || 'Sound4Friends'}</itunes:author>
      <guid isPermaLink="false">${ep.id}</guid>
    </item>`).join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Sound4Friends – Der Podcast</title>
    <description>Der Podcast für elektronische Musik. Jeden Monat neu, direkt aus dem Club in deine Ohren.</description>
    <link>${baseUrl}</link>
    <language>de-de</language>
    <itunes:author>Sound4Friends</itunes:author>
    <itunes:type>episodic</itunes:type>
    <itunes:owner>
      <itunes:name>Sound4Friends</itunes:name>
      <itunes:email>info@sound4friends.de</itunes:email>
    </itunes:owner>
    <itunes:image href="${IMAGES.LOGO_SQUARE}"/>
    <itunes:category text="Music">
      <itunes:category text="Music Commentary"/>
    </itunes:category>
    <itunes:explicit>no</itunes:explicit>
    ${items}
  </channel>
</rss>`;
};

// --- CHART COMPONENTS ---
const SimpleBarChart = ({ data, labels, height = 200 }: { data: number[], labels: string[], height?: number }) => {
  const max = Math.max(...data, 1);
  return (
    <div className="w-full flex items-end justify-between gap-2 pt-8" style={{ height }}>
      {data.map((val, i) => (
        <div key={i} className="flex-1 flex flex-col items-center group relative">
          <div 
            className="w-full bg-brand-accent/20 border-t-2 border-brand-accent rounded-t-lg transition-all duration-500 group-hover:bg-brand-accent/40"
            style={{ height: `${(val / max) * 100}%` }}
          >
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-brand-accent text-black text-[10px] font-black px-2 py-1 rounded">
              {val}
            </div>
          </div>
          <div className="mt-2 text-[8px] uppercase font-black text-gray-600 truncate w-full text-center">
            {labels[i]}
          </div>
        </div>
      ))}
    </div>
  );
};

const SimpleLineChart = ({ data, height = 200 }: { data: number[], height?: number }) => {
  const max = Math.max(...data, 1);
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - (val / max) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="w-full relative pt-4" style={{ height }}>
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id="line-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#428CC7" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#428CC7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline fill="url(#line-gradient)" stroke="none" points={`0,100 ${points} 100,100`} />
        <polyline fill="none" stroke="#428CC7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" points={points} className="drop-shadow-[0_0_5px_rgba(66,140,199,0.5)]" />
        {data.map((val, i) => {
           const x = (i / (data.length - 1)) * 100;
           const y = 100 - (val / max) * 100;
           return <circle key={i} cx={x} cy={y} r="1.5" fill="#428CC7" className="animate-pulse" />;
        })}
      </svg>
    </div>
  );
};

// --- COMPONENTS ---

// 1. Navigation
const Navbar = ({ userRole }: { userRole: UserRole }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const isAdmin = userRole === UserRole.ADMIN;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Startseite', path: '/' },
    { name: 'Artists', path: '/artists' },
    { name: 'FAQ', path: '/faq' },
    { name: 'Kontakt', path: '/kontakt' },
  ];

  if (isAdmin) navLinks.push({ name: 'Admin Dashboard', path: '/admin/dashboard' });

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-brand-dark/95 backdrop-blur-xl shadow-lg border-b border-white/5 py-2' : 'bg-brand-dark/40 backdrop-blur-sm border-b border-transparent py-4'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/"><div className="text-2xl font-black tracking-tighter text-white italic transition-transform hover:scale-105">SOUND<span className="text-brand-accent">4</span>FRIENDS</div></Link>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              {navLinks.map((link) => (
                <Link key={link.name} to={link.path} className={`relative px-3 py-2 text-sm font-bold uppercase tracking-widest transition-all duration-300 group ${location.pathname === link.path ? 'text-brand-accent' : 'text-gray-400 hover:text-white'}`}>
                  {link.name}
                  <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-brand-accent transform origin-left transition-transform duration-300 ${location.pathname === link.path ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></span>
                </Link>
              ))}
            </div>
          </div>
          <div className="-mr-2 flex md:hidden"><button onClick={() => setIsOpen(!isOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white">{isOpen ? <X size={24} /> : <Menu size={24} />}</button></div>
        </div>
      </div>
      {isOpen && (
        <div className="md:hidden bg-brand-card border-b border-gray-800 animate-fade-in shadow-2xl">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link key={link.name} to={link.path} onClick={() => setIsOpen(false)} className={`block px-3 py-4 rounded-md text-base font-black uppercase tracking-wider ${location.pathname === link.path ? 'text-brand-accent bg-white/5' : 'text-gray-300 hover:text-white'}`}>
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
           <div className="text-3xl font-black tracking-tighter text-white italic">SOUND<span className="text-brand-accent">4</span>FRIENDS</div>
           <p className="text-gray-400 text-sm max-w-sm">Der Podcast für elektronische Musik. Jeden Monat neu, direkt aus dem Club in deine Ohren.</p>
           <div className="flex items-center space-x-2 text-brand-accent text-sm"><Rss size={14} /><span>RSS Feed Verfügbar</span></div>
        </div>
        <div>
          <h3 className="text-white font-bold uppercase tracking-wider mb-6 text-sm">Menü</h3>
          <ul className="space-y-3 text-sm text-gray-400">
            <li><Link to="/" className="hover:text-brand-accent transition-colors">Startseite</Link></li>
            <li><Link to="/artists" className="hover:text-brand-accent transition-colors">Artists</Link></li>
            <li><Link to="/faq" className="hover:text-brand-accent transition-colors">FAQ</Link></li>
            <li><Link to="/kontakt" className="hover:text-brand-accent transition-colors">Kontakt</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-white font-bold uppercase tracking-wider mb-6 text-sm">Social</h3>
          <div className="flex space-x-4">
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-brand-accent"><Instagram size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-brand-accent"><Music size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-brand-accent"><Mic2 size={20} /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-600 text-sm">
        <div>&copy; {new Date().getFullYear()} Sound4Friends.</div>
        <div className="flex space-x-6">
          <Link to="/impressum" className="hover:text-brand-accent transition-colors">Impressum</Link>
          <Link to="/datenschutz" className="hover:text-brand-accent transition-colors">Datenschutz</Link>
          <Link to="/admin" className="hover:text-brand-accent transition-colors font-bold uppercase text-[10px]">Admin</Link>
        </div>
      </div>
    </div>
  </footer>
);

// 3. Audio Player
interface PlayerProps {
  currentEpisode: Episode | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  onClose: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
}

type RepeatMode = 'off' | 'one' | 'all';

const PlayerBar = ({ currentEpisode, isPlaying, onPlayPause, onClose, onNext, onPrevious }: PlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');

  useEffect(() => {
    if (currentEpisode && audioRef.current) {
      if (isPlaying) audioRef.current.play().catch(() => {});
      else audioRef.current.pause();
    }
  }, [isPlaying, currentEpisode]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const total = audioRef.current.duration;
      setCurrentTime(current);
      if (total) {
        setDuration(total);
        setProgress((current / total) * 100);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value);
    if (audioRef.current && duration) {
      audioRef.current.currentTime = (newProgress / 100) * duration;
      setProgress(newProgress);
    }
  };

  if (!currentEpisode) return null;

  return (
    <div className="fixed bottom-0 left-0 w-full bg-brand-gray/95 backdrop-blur-xl border-t border-brand-accent/20 p-3 md:p-5 z-50 animate-fade-in-up">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="hidden md:flex items-center space-x-4 w-1/4">
          <img src={currentEpisode.imageUrl} className="w-14 h-14 rounded-xl object-cover shadow-lg" />
          <div className="overflow-hidden">
            <h4 className="text-white font-bold text-sm truncate">{currentEpisode.title}</h4>
            <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">{currentEpisode.date}</p>
          </div>
        </div>
        <div className="flex flex-col items-center flex-1 w-full md:w-auto">
          <div className="flex items-center space-x-4 md:space-x-8 mb-2">
            <button onClick={onPrevious} className="text-gray-400 hover:text-white"><SkipBack size={20} fill="currentColor" /></button>
            <button onClick={onPlayPause} className="w-14 h-14 rounded-full bg-brand-accent hover:bg-white text-black flex items-center justify-center transition-all shadow-xl">
              {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
            </button>
            <button onClick={onNext} className="text-gray-400 hover:text-white"><SkipForward size={20} fill="currentColor" /></button>
          </div>
          <div className="w-full flex items-center space-x-3">
            <span className="text-[10px] font-mono text-gray-500">{formatTime(currentTime)}</span>
            <input type="range" min="0" max="100" step="0.1" value={progress} onChange={handleSeek} className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-brand-accent" />
            <span className="text-[10px] font-mono text-gray-500">{formatTime(duration)}</span>
          </div>
          <audio ref={audioRef} src={currentEpisode.audioUrl} onTimeUpdate={handleTimeUpdate} onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)} onEnded={onPlayPause} />
        </div>
        <div className="hidden md:flex items-center justify-end space-x-4 w-1/4">
           <button onClick={() => setIsMuted(!isMuted)} className="text-gray-400 hover:text-white">{isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
           <button onClick={onClose} className="text-gray-600 hover:text-white transition-colors"><X size={24} /></button>
        </div>
      </div>
    </div>
  );
};

// --- PAGES ---
const HomePage = ({ episodes, onPlay, isLoading }: { episodes: Episode[], onPlay: (ep: Episode) => void, isLoading: boolean }) => {
  const handleShare = (ep: Episode, e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/#ep-${ep.id}`;
    if (navigator.share) navigator.share({ title: ep.title, url }).catch(console.error);
    else { navigator.clipboard.writeText(url).then(() => alert("Link kopiert!")); }
  };

  return (
    <div className="min-h-screen bg-brand-dark">
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
         <div className="absolute inset-0 bg-black">
            <img src={IMAGES.HERO_1} className="w-full h-full object-cover opacity-30 animate-ken-burns" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark"></div>
         </div>
         <div className="relative z-10 text-center px-4 max-w-4xl animate-fade-in-up">
            <span className="text-brand-accent font-black tracking-[0.4em] text-xs mb-6 block uppercase">Sound4Friends Podcast</span>
            <h1 className="text-6xl md:text-8xl font-black text-white italic tracking-tighter mb-8">DEEP <span className="text-brand-accent">HOUSE</span> VIBES</h1>
            <p className="text-gray-400 text-lg md:text-xl font-light mb-10 max-w-2xl mx-auto">Tauche ein in die Welt der elektronischen Musik. Jeden Monat neu, direkt aus dem Studio in deine Ohren.</p>
            <div className="flex wrap justify-center gap-4">
               <button onClick={() => episodes.length && onPlay(episodes[0])} className="px-10 py-4 bg-brand-accent text-black font-black uppercase tracking-widest hover:bg-white transition-all rounded-full shadow-xl">Jetzt Hören</button>
               <Link to="/artists" className="px-10 py-4 bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest hover:bg-white/10 transition-all rounded-full backdrop-blur-md">Alle Artists</Link>
            </div>
         </div>
      </section>

      <section className="py-24 px-4 max-w-7xl mx-auto">
        <h2 className="text-4xl font-black text-white italic uppercase mb-16">Letzte Folgen</h2>
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-brand-accent" size={40} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {episodes.map((ep) => (
              <div key={ep.id} className="group bg-brand-card rounded-2xl border border-white/5 overflow-hidden hover:border-brand-accent/50 transition-all shadow-2xl">
                <div className="relative aspect-square overflow-hidden bg-black">
                   <img src={ep.imageUrl} className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-all duration-700" />
                   <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <button onClick={() => onPlay(ep)} className="w-20 h-20 rounded-full bg-brand-accent text-black flex items-center justify-center transform scale-90 group-hover:scale-100 transition-all"><Play size={40} fill="currentColor" /></button>
                   </div>
                   <div className="absolute bottom-4 left-4"><span className="bg-black/80 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-white/10">{ep.duration}</span></div>
                </div>
                <div className="p-8">
                   <div className="text-brand-accent text-[10px] font-black uppercase tracking-[0.2em] mb-3">{ep.date}</div>
                   <h3 className="text-xl font-bold text-white mb-4 line-clamp-1">{ep.title}</h3>
                   <p className="text-gray-500 text-sm line-clamp-2 mb-8">{ep.description}</p>
                   <div className="flex gap-3">
                     <button onClick={() => onPlay(ep)} className="flex-1 py-4 bg-white/5 border border-white/10 text-white font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-white hover:text-black transition-all">Abspielen</button>
                     <button onClick={(e) => handleShare(ep, e)} className="px-6 py-4 border border-white/10 text-white font-bold rounded-xl hover:bg-brand-accent hover:text-black transition-all"><Share2 size={14} /></button>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

const ArtistsPage = ({ artists }: { artists: Artist[] }) => (
  <div className="pt-40 pb-24 px-4 min-h-screen bg-brand-dark">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-5xl md:text-8xl font-black text-white italic mb-24 text-center tracking-tighter uppercase">The <span className="text-brand-accent">Artists</span></h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
        {artists.map((artist) => (
          <div key={artist.id} className="group bg-brand-card rounded-3xl overflow-hidden border border-white/10 flex flex-col md:flex-row shadow-2xl">
             <div className="w-full md:w-1/2 aspect-square overflow-hidden bg-black"><img src={artist.image} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" /></div>
             <div className="p-10 flex-1 flex flex-col justify-center">
                <div className="text-brand-accent text-xs font-black uppercase tracking-[0.3em] mb-4">{artist.role}</div>
                <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter mb-6">{artist.name}</h2>
                <p className="text-gray-400 leading-relaxed mb-8">{artist.bio}</p>
                <div className="flex space-x-4"><button className="p-3 rounded-full bg-white/5 hover:bg-brand-accent hover:text-black transition-all"><Instagram size={20}/></button><button className="p-3 rounded-full bg-white/5 hover:bg-brand-accent hover:text-black transition-all"><Music size={20}/></button></div>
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
    <div className="pt-40 pb-24 px-4 min-h-screen bg-brand-dark">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-5xl font-black text-white italic mb-20 text-center uppercase tracking-tighter">FAQ</h1>
        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <div key={idx} className={`bg-brand-card rounded-2xl border ${openIndex === idx ? 'border-brand-accent/50 shadow-xl' : 'border-white/5'} transition-all overflow-hidden`}>
              <button className="w-full p-8 text-left flex justify-between items-center" onClick={() => setOpenIndex(openIndex === idx ? null : idx)}>
                <span className={`text-lg font-bold ${openIndex === idx ? 'text-brand-accent' : 'text-white'}`}>{faq.question}</span>
                <span className={`transform transition-transform ${openIndex === idx ? 'rotate-180' : ''}`}>▼</span>
              </button>
              {openIndex === idx && <div className="px-8 pb-8 text-gray-400 leading-relaxed animate-fade-in">{faq.answer}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ContactPage = () => {
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [mathQuestion, setMathQuestion] = useState({ a: 0, b: 0 });
  const [userAnswer, setUserAnswer] = useState('');
  const generateChallenge = () => { setMathQuestion({ a: Math.floor(Math.random() * 10) + 1, b: Math.floor(Math.random() * 10) + 1 }); setUserAnswer(''); };
  useEffect(() => generateChallenge(), []);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot !== '') { setStatus('error'); setErrorMessage('Bot detected.'); return; }
    if (parseInt(userAnswer) !== mathQuestion.a + mathQuestion.b) { setErrorMessage('Sicherheitsfrage falsch.'); setStatus('error'); return; }
    setStatus('success');
  };

  return (
    <div className="pt-40 pb-24 px-4 min-h-screen bg-brand-dark">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20">
        <div className="flex flex-col justify-center">
           <h1 className="text-6xl font-black text-white italic mb-8 uppercase tracking-tighter">Kontakt <span className="text-brand-accent">aufnehmen</span></h1>
           <p className="text-gray-400 text-lg mb-12 max-w-md">Du hast Fragen, Feedback oder möchtest uns buchen? Schreib uns einfach eine Nachricht.</p>
           <div className="flex items-center space-x-6">
              <div className="w-16 h-16 rounded-2xl bg-brand-card border border-white/5 flex items-center justify-center text-brand-accent shadow-xl"><Mail size={28} /></div>
              <div><div className="text-gray-500 text-[10px] uppercase font-bold tracking-widest mb-1">E-Mail</div><div className="text-white font-bold text-lg">info@sound4friends.de</div></div>
           </div>
        </div>
        <div className="bg-brand-card p-8 md:p-12 rounded-[40px] border border-white/10 shadow-3xl">
           <form onSubmit={handleSubmit} className="space-y-6">
              <input required placeholder="Dein Name" className="w-full bg-black/40 border border-white/5 rounded-2xl p-5 text-white focus:border-brand-accent outline-none transition-colors" />
              <input required type="email" placeholder="Deine E-Mail" className="w-full bg-black/40 border border-white/5 rounded-2xl p-5 text-white focus:border-brand-accent outline-none transition-colors" />
              <div className="hidden absolute opacity-0"><input type="text" tabIndex={-1} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></div>
              <textarea required placeholder="Deine Nachricht..." className="w-full bg-black/40 border border-white/5 rounded-2xl p-5 text-white h-40 focus:border-brand-accent outline-none transition-colors resize-none" />
              <div className="bg-black/20 p-6 rounded-3xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                 <div className="flex items-center gap-4"><div className="w-10 h-10 rounded-xl bg-brand-accent/10 flex items-center justify-center text-brand-accent"><ShieldCheck size={20} /></div><div><div className="text-[10px] font-black uppercase text-gray-500 mb-1">Was ist {mathQuestion.a} + {mathQuestion.b}?</div></div></div>
                 <div className="flex items-center gap-3 w-full md:w-auto"><input required type="number" value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} placeholder="?" className="w-full md:w-24 bg-black/60 border border-white/10 rounded-xl p-3 text-center text-white focus:border-brand-accent outline-none" /><button type="button" onClick={generateChallenge} className="p-3 text-gray-500 hover:text-white"><RefreshCw size={18} /></button></div>
              </div>
              {errorMessage && <div className="p-4 bg-red-500/10 text-red-500 text-xs font-bold rounded-2xl">{errorMessage}</div>}
              <button type="submit" className={`w-full py-5 rounded-2xl font-black uppercase tracking-widest transition-all ${status === 'success' ? 'bg-green-500 text-white' : 'bg-white text-black hover:bg-brand-accent shadow-2xl'}`}>
                {status === 'success' ? 'Gesendet' : 'Nachricht senden'}
              </button>
           </form>
        </div>
      </div>
    </div>
  );
};

const SimplePage = ({ title, content }: { title: string, content: React.ReactNode }) => (
  <div className="pt-40 pb-24 px-4 min-h-screen bg-brand-dark"><div className="max-w-3xl mx-auto"><h1 className="text-4xl font-black text-white mb-10 italic uppercase border-b border-white/5 pb-6">{title}</h1><div className="prose prose-invert prose-lg text-gray-400">{content}</div></div></div>
);

// --- ADMIN LOGIN ---
const AdminLogin = ({ onLogin }: { onLogin: () => void }) => {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
      <Link to="/" className="mb-12 text-gray-500 hover:text-white flex items-center text-sm font-bold uppercase tracking-widest transition-colors"><ArrowLeft size={16} className="mr-2"/> Zur Startseite</Link>
      <div className="w-full max-w-md bg-brand-gray p-10 rounded-[40px] border border-white/5 shadow-2xl">
         <h2 className="text-2xl font-black text-white italic mb-10 text-center uppercase">Admin Login</h2>
         <form onSubmit={(e) => { e.preventDefault(); if (user==='admin' && pass==='password') onLogin(); }} className="space-y-6">
            <input value={user} onChange={e=>setUser(e.target.value)} placeholder="Benutzername" className="w-full bg-black border border-white/5 rounded-2xl p-5 text-white focus:border-brand-accent outline-none" />
            <input value={pass} onChange={e=>setPass(e.target.value)} type="password" placeholder="Passwort" className="w-full bg-black border border-white/5 rounded-2xl p-5 text-white focus:border-brand-accent outline-none" />
            <button type="submit" className="w-full bg-brand-accent text-black font-black py-5 rounded-2xl hover:bg-white transition-all shadow-xl">LOGIN</button>
         </form>
      </div>
    </div>
  );
};

// --- FILE DROPZONE ---
const FileDropZone = ({ onFileUploaded, initialUrl, label, accept, folder, icon: Icon }: { onFileUploaded: (url: string) => void, initialUrl: string, label: string, accept: string, folder: string, icon: any }) => {
  const [uploading, setUploading] = useState(false);
  const handleFile = (file: File) => {
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      onFileUploaded(`${folder}/${file.name}`);
    }, 1500);
  };
  return (
    <div className="space-y-3">
      <label className="text-[10px] uppercase font-black tracking-widest text-gray-500 flex items-center"><Icon size={12} className="mr-2"/> {label}</label>
      <div className="relative h-44 rounded-3xl border-2 border-dashed border-white/10 bg-black/40 hover:bg-white/5 transition-all flex flex-col items-center justify-center p-6 text-center overflow-hidden">
        {uploading ? <Loader2 className="animate-spin text-brand-accent" size={24}/> : (
          initialUrl ? <div className="flex flex-col items-center">{accept.includes('image') ? <img src={initialUrl} className="w-16 h-16 rounded-xl object-cover mb-2" /> : <Music size={24}/>}<span className="text-[10px] text-gray-500 truncate max-w-full">{initialUrl.split('/').pop()}</span><button onClick={() => onFileUploaded("")} className="text-[8px] text-red-500 uppercase mt-2 font-bold">Entfernen</button></div> :
          <>
            <UploadCloud className="text-gray-500 mb-2" size={24} />
            <div className="text-xs text-gray-400">Datei ziehen oder klicken</div>
            <input type="file" accept={accept} onChange={(e) => e.target.files && handleFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
          </>
        )}
      </div>
    </div>
  );
};

// --- REUSABLE SEO FIELD WITH AI BUTTON ---
const SeoField = ({ label, name, value, onChange, onAiClick, isLoading, type = 'input', placeholder }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] uppercase font-black tracking-widest text-gray-500 flex justify-between">{label}</label>
    <div className="relative group">
      {type === 'textarea' ? (
        <textarea name={name} value={value} onChange={onChange} rows={name.includes('Description') ? 3 : 4} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 pr-12 text-white focus:border-brand-accent outline-none resize-none transition-colors" placeholder={placeholder} />
      ) : (
        <input name={name} value={value} onChange={onChange} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 pr-12 text-white focus:border-brand-accent outline-none transition-colors" placeholder={placeholder} />
      )}
      <button type="button" onClick={() => onAiClick(name, value)} disabled={isLoading} className="absolute right-3 top-3 p-2 bg-brand-accent/10 hover:bg-brand-accent text-brand-accent hover:text-white rounded-xl transition-all disabled:opacity-50" title="Mit AI via n8n optimieren">
        {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
      </button>
    </div>
  </div>
);

// --- SEO MANAGEMENT COMPONENT ---
const SeoDashboard = ({ seo, onUpdateSeo, onSave }: { seo: SeoSettings, onUpdateSeo: (s: SeoSettings) => void, onSave: (s: SeoSettings) => void }) => {
  const [aiLoadingField, setAiLoadingField] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onUpdateSeo({ ...seo, [name]: value });
  };

  const handleAiGenerate = async (field: string, currentValue: string) => {
    setAiLoadingField(field);
    const newValue = await api.generateAiSeo(field, currentValue);
    onUpdateSeo({ ...seo, [field]: newValue });
    setAiLoadingField(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-fade-in">
      <div className="space-y-8">
        {/* Google Metadata */}
        <div className="bg-brand-gray p-8 rounded-[40px] border border-white/5 shadow-xl">
           <h3 className="text-lg font-black text-white italic uppercase tracking-tighter mb-8 flex items-center"><Globe className="mr-3 text-brand-accent" size={20}/> Website Metadaten</h3>
           <div className="space-y-6">
              <SeoField label="SEO Seitentitel" name="title" value={seo.title} onChange={handleChange} onAiClick={handleAiGenerate} isLoading={aiLoadingField === 'title'} placeholder="Sound4Friends – Der Podcast" />
              <SeoField label="Meta-Beschreibung" name="description" value={seo.description} onChange={handleChange} onAiClick={handleAiGenerate} isLoading={aiLoadingField === 'description'} type="textarea" placeholder="Tauche ein in die Welt der elektronischen Musik..." />
              <SeoField label="Keywords" name="keywords" value={seo.keywords} onChange={handleChange} onAiClick={handleAiGenerate} isLoading={aiLoadingField === 'keywords'} placeholder="Techno, Podcast, Deep House" />
           </div>
        </div>

        {/* Open Graph Metadata */}
        <div className="bg-brand-gray p-8 rounded-[40px] border border-white/5 shadow-xl">
           <div className="flex justify-between items-center mb-8">
              <h3 className="text-lg font-black text-white italic uppercase tracking-tighter flex items-center"><Share2 className="mr-3 text-brand-accent" size={20}/> Social Media (Open Graph)</h3>
              <div className="p-2 bg-brand-accent/10 rounded-xl text-brand-accent"><Info size={16}/></div>
           </div>
           <div className="space-y-6">
              <SeoField label="OG Titel (Social Media)" name="ogTitle" value={seo.ogTitle || ''} onChange={handleChange} onAiClick={handleAiGenerate} isLoading={aiLoadingField === 'ogTitle'} placeholder="Z.B. Höre Sound4Friends auf Spotify" />
              <SeoField label="OG Beschreibung" name="ogDescription" value={seo.ogDescription || ''} onChange={handleChange} onAiClick={handleAiGenerate} isLoading={aiLoadingField === 'ogDescription'} type="textarea" placeholder="Kurze, knackige Beschreibung für Social Media..." />
              <FileDropZone 
                label="Open Graph Bild"
                accept="image/*"
                folder="/Uploads/og-image"
                initialUrl={seo.ogImageUrl || ''}
                icon={ImageIcon}
                onFileUploaded={(url) => onUpdateSeo({ ...seo, ogImageUrl: url })}
              />
           </div>
        </div>

        <button onClick={() => onSave(seo)} className="w-full py-5 bg-brand-accent text-black font-black uppercase tracking-widest rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all hover:bg-white"><Save size={18}/> Alle SEO-Daten Speichern</button>
      </div>

      {/* Previews */}
      <div className="space-y-10">
        <div className="bg-brand-card p-10 rounded-[40px] border border-white/5 shadow-2xl sticky top-32">
          <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-6 flex items-center"><Search size={14} className="mr-2"/> Google Vorschau</h3>
          <div className="bg-white p-6 rounded-2xl mb-12 shadow-inner">
             <div className="text-[#1a0dab] text-xl hover:underline cursor-pointer mb-1 truncate">{seo.title || "Sound4Friends – Der Podcast"}</div>
             <div className="text-[#006621] text-sm mb-1">https://sound4friends.de</div>
             <div className="text-[#545454] text-sm leading-snug line-clamp-2">{seo.description || "Tauche ein in die Welt der elektronischen Musik..."}</div>
          </div>

          <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest mb-6 flex items-center"><Share2 size={14} className="mr-2"/> Social Share Vorschau</h3>
          <div className="bg-brand-dark rounded-3xl border border-white/10 overflow-hidden max-w-sm mx-auto shadow-2xl">
             <div className="aspect-[1.91/1] bg-black relative overflow-hidden">
                <img src={seo.ogImageUrl || seo.mainCoverUrl || IMAGES.HERO_1} className="w-full h-full object-cover opacity-80" />
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="bg-black/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center gap-4">
                      <div className="w-10 h-10 bg-brand-accent rounded flex items-center justify-center text-black"><Mic2 size={24} /></div>
                      <div><div className="text-[10px] font-black text-white italic">SOUND4FRIENDS</div><div className="text-[8px] text-gray-400 uppercase tracking-widest">JETZT REINHÖREN</div></div>
                   </div>
                </div>
             </div>
             <div className="p-4 bg-[#242424]">
                <div className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">SOUND4FRIENDS.DE</div>
                <div className="text-sm font-bold text-white leading-tight truncate">{seo.ogTitle || seo.title}</div>
                <div className="mt-1 text-xs text-gray-500 line-clamp-2">{seo.ogDescription || seo.description}</div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- EDITORS ---

const EpisodeEditor = ({ episode, onSave, onCancel }: { episode: Partial<Episode>, onSave: (e: any) => void, onCancel: () => void }) => {
  const [formData, setFormData] = useState<Partial<Episode>>({
     title: '', description: '', date: new Date().toISOString().split('T')[0], duration: '', audioUrl: '', imageUrl: '', ...episode
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ 
       ...formData, 
       id: formData.id || Date.now().toString(),
       playCount: formData.playCount || 0
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-brand-gray border border-white/10 rounded-[40px] w-full max-w-2xl shadow-3xl max-h-[90vh] overflow-y-auto">
        <div className="p-8 border-b border-white/5 flex justify-between items-center sticky top-0 bg-brand-gray z-10">
           <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">{episode.id ? 'Episode Bearbeiten' : 'Neue Episode'}</h3>
           <button onClick={onCancel} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Titel</label>
                    <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Datum</label>
                    <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Dauer</label>
                    <input placeholder="z.B. 60:00" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
                 </div>
              </div>
              <div className="space-y-4">
                 <FileDropZone label="Cover Image" accept="image/*" folder="/Uploads/episodes" initialUrl={formData.imageUrl || ''} icon={ImageIcon} onFileUploaded={(url) => setFormData({...formData, imageUrl: url})} />
                 <FileDropZone label="Audio File" accept="audio/*" folder="/Uploads/audio" initialUrl={formData.audioUrl || ''} icon={Music2} onFileUploaded={(url) => setFormData({...formData, audioUrl: url})} />
              </div>
           </div>
           <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Beschreibung</label>
              <textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-brand-accent outline-none resize-none" />
           </div>
           <div className="pt-6 flex gap-4">
              <button type="button" onClick={onCancel} className="flex-1 py-4 bg-white/5 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-white/10">Abbrechen</button>
              <button type="submit" className="flex-[2] py-4 bg-brand-accent text-black font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-white shadow-xl">Speichern</button>
           </div>
        </form>
      </div>
    </div>
  );
};

const ArtistEditor = ({ artist, onSave, onCancel }: { artist: Partial<Artist>, onSave: (a: any) => void, onCancel: () => void }) => {
  const [formData, setFormData] = useState<Partial<Artist>>({
     name: '', role: '', bio: '', image: '', ...artist
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, id: formData.id || Date.now().toString() });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-brand-gray border border-white/10 rounded-[40px] w-full max-w-lg shadow-3xl">
        <div className="p-8 border-b border-white/5 flex justify-between items-center">
           <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">{artist.id ? 'Artist Bearbeiten' : 'Neuer Artist'}</h3>
           <button onClick={onCancel} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} className="text-gray-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
           <FileDropZone label="Profilbild" accept="image/*" folder="/Uploads/artists" initialUrl={formData.image || ''} icon={UserPlus} onFileUploaded={(url) => setFormData({...formData, image: url})} />
           <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Name</label>
              <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
           </div>
           <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Rolle</label>
              <input required value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
           </div>
           <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-gray-500">Bio</label>
              <textarea rows={3} value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-white focus:border-brand-accent outline-none resize-none" />
           </div>
           <div className="pt-6 flex gap-4">
              <button type="button" onClick={onCancel} className="flex-1 py-4 bg-white/5 text-white font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-white/10">Abbrechen</button>
              <button type="submit" className="flex-[2] py-4 bg-brand-accent text-black font-bold uppercase tracking-widest text-xs rounded-2xl hover:bg-white shadow-xl">Speichern</button>
           </div>
        </form>
      </div>
    </div>
  );
};

// --- ADMIN DASHBOARD ---
const AdminDashboard = ({ episodes, artists, seo, onLogout, onUpdateEpisodes, onUpdateArtists, onUpdateSeo }: { episodes: Episode[], artists: Artist[], seo: SeoSettings, onLogout: () => void, onUpdateEpisodes: (eps: Episode[]) => void, onUpdateArtists: (arts: Artist[]) => void, onUpdateSeo: (s: SeoSettings) => void }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'episodes' | 'artists' | 'statistics' | 'seo' | 'rss'>('dashboard');
  const [editingEpisode, setEditingEpisode] = useState<Episode | null>(null);
  const [editingArtist, setEditingArtist] = useState<Artist | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void; }>({ isOpen: false, title: '', message: '', onConfirm: () => {}, });

  const totalPlays = useMemo(() => episodes.reduce((acc, ep) => acc + (ep.playCount || 0), 0), [episodes]);

  const handleSaveEpisode = async (updatedEp: Episode) => {
    setIsSaving(true);
    const newEpisodes = await api.saveEpisode(updatedEp, isAdding);
    onUpdateEpisodes(newEpisodes);
    setEditingEpisode(null);
    setIsAdding(false);
    setIsSaving(false);
  };

  const handleSaveArtist = async (updatedArt: Artist) => {
    setIsSaving(true);
    const newArtists = await api.saveArtist(updatedArt, isAdding);
    onUpdateArtists(newArtists);
    setEditingArtist(null);
    setIsAdding(false);
    setIsSaving(false);
  };

  const handleSaveSeo = async (s: SeoSettings) => {
    setIsSaving(true);
    const updatedSeo = await api.saveSeo(s);
    onUpdateSeo(updatedSeo);
    setIsSaving(false);
  };

  const handleDeleteEpisode = (id: string, title: string) => {
    setDeleteConfirmation({ isOpen: true, title: "Episode löschen", message: `Bist du sicher, dass du "${title}" unwiderruflich löschen möchtest?`, onConfirm: async () => { setIsSaving(true); const updated = await api.deleteEpisode(id); onUpdateEpisodes(updated); setDeleteConfirmation(prev => ({ ...prev, isOpen: false })); setIsSaving(false); } });
  };

  const handleDeleteArtist = (id: string, name: string) => {
    setDeleteConfirmation({ isOpen: true, title: "Artist löschen", message: `Bist du sicher, dass du "${name}" aus dem System entfernen möchtest?`, onConfirm: async () => { setIsSaving(true); const updated = await api.deleteArtist(id); onUpdateArtists(updated); setDeleteConfirmation(prev => ({ ...prev, isOpen: false })); setIsSaving(false); } });
  };

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col md:flex-row relative">
      {isSaving && <div className="absolute inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center"><div className="bg-brand-gray border border-white/10 p-8 rounded-[30px] shadow-3xl flex flex-col items-center"><Loader2 className="animate-spin text-brand-accent mb-4" size={40} /><p className="text-white font-black uppercase tracking-widest text-xs">Datenbank wird aktualisiert...</p></div></div>}
      <div className="w-full md:w-64 bg-brand-gray border-r border-white/5 p-8 flex flex-col">
         <div className="text-2xl font-black italic text-white tracking-tighter mb-12">SOUND<span className="text-brand-accent">4</span>FRIENDS</div>
         <nav className="space-y-4 flex-1">
           <Link to="/" className="w-full text-left p-4 rounded-2xl font-black flex items-center transition-all text-gray-400 hover:text-white hover:bg-white/5 mb-6 border border-white/5"><ArrowLeft size={18} className="mr-3" /> Zur Website</Link>
           <button onClick={() => setActiveTab('dashboard')} className={`w-full text-left p-4 rounded-2xl font-black flex items-center transition-all ${activeTab === 'dashboard' ? 'bg-brand-accent text-black shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><LayoutDashboard size={18} className="mr-3" /> Dashboard</button>
           <button onClick={() => setActiveTab('episodes')} className={`w-full text-left p-4 rounded-2xl font-black flex items-center transition-all ${activeTab === 'episodes' ? 'bg-brand-accent text-black shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Mic2 size={18} className="mr-3" /> Episoden</button>
           <button onClick={() => setActiveTab('artists')} className={`w-full text-left p-4 rounded-2xl font-black flex items-center transition-all ${activeTab === 'artists' ? 'bg-brand-accent text-black shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Users size={18} className="mr-3" /> Artists</button>
           <button onClick={() => setActiveTab('statistics')} className={`w-full text-left p-4 rounded-2xl font-black flex items-center transition-all ${activeTab === 'statistics' ? 'bg-brand-accent text-black shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><BarChart3 size={18} className="mr-3" /> Statistiken</button>
           <button onClick={() => setActiveTab('seo')} className={`w-full text-left p-4 rounded-2xl font-black flex items-center transition-all ${activeTab === 'seo' ? 'bg-brand-accent text-black shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Globe size={18} className="mr-3" /> SEO & Social</button>
           <button onClick={() => setActiveTab('rss')} className={`w-full text-left p-4 rounded-2xl font-black flex items-center transition-all ${activeTab === 'rss' ? 'bg-brand-accent text-black shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><Rss size={18} className="mr-3" /> RSS Vorschau</button>
         </nav>
         <button onClick={onLogout} className="mt-8 p-4 text-red-500 font-black uppercase tracking-widest text-[10px] flex items-center hover:text-red-400 transition-colors border border-red-500/10 rounded-2xl"><LogOut size={16} className="mr-3" /> Logout</button>
      </div>
      <div className="flex-1 p-6 md:p-12 overflow-y-auto">
         <div className="flex justify-between items-center mb-12">
            <div><h1 className="text-4xl md:text-5xl font-black text-white italic uppercase tracking-tighter mb-2">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1><p className="text-gray-500 text-sm font-bold uppercase tracking-widest">Database persistence active.</p></div>
            <div className="flex gap-4">
              {activeTab === 'episodes' && <button onClick={() => { setEditingEpisode({} as Episode); setIsAdding(true); }} className="px-8 py-4 bg-brand-accent text-black font-black rounded-2xl text-xs uppercase tracking-widest">+ Neue Folge</button>}
              {activeTab === 'artists' && <button onClick={() => { setEditingArtist({} as Artist); setIsAdding(true); }} className="px-8 py-4 bg-brand-accent text-black font-black rounded-2xl text-xs uppercase tracking-widest">+ Artist</button>}
            </div>
         </div>
         {activeTab === 'dashboard' && <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16"><div className="bg-brand-gray p-8 rounded-[30px] border border-white/5 shadow-xl relative overflow-hidden"><div className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Total Plays</div><div className="text-5xl font-black text-white tracking-tighter">{totalPlays.toLocaleString('de-DE')}</div></div><div className="bg-brand-gray p-8 rounded-[30px] border border-white/5 shadow-xl relative overflow-hidden"><div className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-2">Abonnenten</div><div className="text-5xl font-black text-brand-accent tracking-tighter">842</div></div></div>}
         {activeTab === 'statistics' && <div className="space-y-12 animate-fade-in"><SimpleLineChart data={[240, 310, 450, 420, 580, 720, 680, 810, 950, 1100, 1050, 1200]} height={250} /><SimpleBarChart data={episodes.map(ep => ep.playCount || 0)} labels={episodes.map(ep => ep.title.slice(-4))} height={250} /></div>}
         {activeTab === 'rss' && <div className="bg-brand-card rounded-[40px] p-8 border border-white/5 font-mono text-xs text-gray-400 overflow-auto h-[600px]"><pre>{generateRSSFeed(episodes)}</pre></div>}
         {activeTab === 'seo' && <SeoDashboard seo={seo} onUpdateSeo={onUpdateSeo} onSave={handleSaveSeo} />}
         {(activeTab === 'dashboard' || activeTab === 'episodes') && <div className="bg-brand-gray rounded-[30px] border border-white/5 shadow-3xl overflow-hidden mb-12"><div className="grid grid-cols-1 divide-y divide-white/5">{episodes.map(ep => (<div key={ep.id} className="p-6 flex flex-col md:flex-row justify-between items-center hover:bg-white/5 transition-all group"><div className="flex items-center w-full md:w-auto"><div className="w-16 h-16 rounded-2xl overflow-hidden mr-6 shadow-xl"><img src={ep.imageUrl} className="w-full h-full object-cover" /></div><div><div className="text-white font-black uppercase tracking-tighter text-lg mb-1">{ep.title}</div><div className="flex space-x-4 text-[10px] font-black uppercase tracking-widest text-gray-500"><span>{ep.date}</span><span className="text-brand-accent">{ep.playCount || 0} Plays</span></div></div></div><div className="flex space-x-3 mt-4 md:mt-0"><button onClick={() => { setEditingEpisode(ep); setIsAdding(false); }} className="p-4 bg-white/5 text-gray-400 hover:text-brand-accent transition-all rounded-2xl"><Edit size={18}/></button><button onClick={() => handleDeleteEpisode(ep.id, ep.title)} className="p-4 bg-white/5 text-gray-400 hover:text-red-500 transition-all rounded-2xl"><Trash2 size={18}/></button></div></div>))}</div></div>}
         {activeTab === 'artists' && <div className="bg-brand-gray rounded-[30px] border border-white/5 shadow-3xl overflow-hidden"><div className="grid grid-cols-1 divide-y divide-white/5">{artists.map(art => (<div key={art.id} className="p-6 flex flex-col md:flex-row justify-between items-center hover:bg-white/5 transition-all group"><div className="flex items-center w-full md:w-auto"><div className="w-16 h-16 rounded-full overflow-hidden mr-6 shadow-xl border-2 border-white/5"><img src={art.image} className="w-full h-full object-cover" /></div><div><div className="text-white font-black uppercase tracking-tighter text-lg mb-1">{art.name}</div><div className="text-[10px] font-black uppercase tracking-widest text-brand-accent">{art.role}</div></div></div><div className="flex space-x-3 mt-4 md:mt-0"><button onClick={() => { setEditingArtist(art); setIsAdding(false); }} className="p-4 bg-white/5 text-gray-400 hover:text-brand-accent transition-all rounded-2xl"><Edit size={18}/></button><button onClick={() => handleDeleteArtist(art.id, art.name)} className="p-4 bg-white/5 text-gray-400 hover:text-red-500 transition-all rounded-2xl"><Trash2 size={18}/></button></div></div>))}</div></div>}
      </div>
      {(editingEpisode || (isAdding && activeTab === 'episodes')) && <EpisodeEditor episode={editingEpisode || {}} onSave={handleSaveEpisode} onCancel={() => { setEditingEpisode(null); setIsAdding(false); }} />}
      {(editingArtist || (isAdding && activeTab === 'artists')) && <ArtistEditor artist={editingArtist || {}} onSave={handleSaveArtist} onCancel={() => { setEditingArtist(null); setIsAdding(false); }} />}
      {deleteConfirmation.isOpen && <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"><div className="bg-brand-gray border border-white/10 rounded-[40px] w-full max-w-md shadow-3xl p-10"><div className="w-16 h-16 rounded-3xl bg-red-500/10 flex items-center justify-center text-red-500 mb-6 mx-auto"><AlertTriangle size={32} /></div><h3 className="text-2xl font-black text-white italic uppercase tracking-tighter mb-4 text-center">{deleteConfirmation.title}</h3><p className="text-gray-400 mb-10 leading-relaxed text-center text-sm">{deleteConfirmation.message}</p><div className="flex gap-4"><button onClick={() => setDeleteConfirmation(prev => ({...prev, isOpen: false}))} className="flex-1 py-4 bg-white/5 text-white font-bold uppercase tracking-widest text-[10px] rounded-2xl hover:bg-white/10">Abbrechen</button><button onClick={deleteConfirmation.onConfirm} className="flex-[2] py-4 bg-red-500 text-white font-bold uppercase tracking-widest text-[10px] rounded-2xl hover:bg-red-600 shadow-xl shadow-red-500/20">Ja, löschen</button></div></div></div>}
    </div>
  );
};

const App = () => {
  const [userRole, setUserRole] = useState<UserRole>(UserRole.GUEST);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [seo, setSeo] = useState<SeoSettings>({} as SeoSettings);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize data
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      const [eps, arts, s] = await Promise.all([
        api.getEpisodes(),
        api.getArtists(),
        api.getSeo()
      ]);
      setEpisodes(eps);
      setArtists(arts);
      setSeo(s);
      setIsLoading(false);
    };
    init();
  }, []);

  // Update SEO head tags
  useEffect(() => {
    if (seo.title) document.title = seo.title;
  }, [seo]);

  const handleLogin = () => setUserRole(UserRole.ADMIN);
  const handleLogout = () => setUserRole(UserRole.GUEST);

  const handlePlay = (ep: Episode) => {
    if (currentEpisode?.id === ep.id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentEpisode(ep);
      setIsPlaying(true);
    }
  };
  
  const handleNext = () => {
     if (!currentEpisode) return;
     const idx = episodes.findIndex(e => e.id === currentEpisode.id);
     if (idx > 0) setCurrentEpisode(episodes[idx - 1]);
  };

  const handlePrev = () => {
     if (!currentEpisode) return;
     const idx = episodes.findIndex(e => e.id === currentEpisode.id);
     if (idx < episodes.length - 1) setCurrentEpisode(episodes[idx + 1]);
  };

  return (
    <HashRouter>
      <Routes>
        <Route path="/admin/*" element={
           userRole === UserRole.ADMIN ? (
             <AdminDashboard 
                episodes={episodes} 
                artists={artists} 
                seo={seo}
                onLogout={handleLogout} 
                onUpdateEpisodes={setEpisodes}
                onUpdateArtists={setArtists}
                onUpdateSeo={setSeo}
             />
           ) : (
             <AdminLogin onLogin={handleLogin} />
           )
        } />
        
        <Route path="*" element={
          <div className="bg-brand-dark min-h-screen text-white font-sans selection:bg-brand-accent selection:text-black">
            <Navbar userRole={userRole} />
            <Routes>
              <Route path="/" element={<HomePage episodes={episodes} onPlay={handlePlay} isLoading={isLoading} />} />
              <Route path="/artists" element={<ArtistsPage artists={artists} />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/kontakt" element={<ContactPage />} />
              <Route path="/impressum" element={<SimplePage title="Impressum" content={<p>Impressum content placeholder...</p>} />} />
              <Route path="/datenschutz" element={<SimplePage title="Datenschutz" content={<p>Datenschutz content placeholder...</p>} />} />
            </Routes>
            <Footer />
            <PlayerBar 
              currentEpisode={currentEpisode} 
              isPlaying={isPlaying} 
              onPlayPause={() => setIsPlaying(!isPlaying)} 
              onClose={() => { setIsPlaying(false); setCurrentEpisode(null); }}
              onNext={handleNext}
              onPrevious={handlePrev}
            />
          </div>
        } />
      </Routes>
    </HashRouter>
  );
};

export default App;
