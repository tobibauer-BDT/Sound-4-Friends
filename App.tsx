
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate, useParams } from 'react-router-dom';
import { 
  Play, Pause, Menu, X, Instagram, Music, Rss, Mic2, 
  Mail, CheckCircle, Trash2, LogOut, LayoutDashboard, Copy, 
  SkipBack, SkipForward, Volume2, VolumeX, ExternalLink, 
  Loader2, Download, Share2, Edit, BarChart3, Users, 
  Save, ArrowLeft, Eye, Repeat, Repeat1, Square, Settings,
  Type as FontIcon, Calendar, Clock, Image as ImageIcon, Music2, AlertCircle,
  FileCode, Terminal, ChevronRight, UploadCloud, FileAudio, FileWarning,
  UserPlus, UserCog, Camera, BarChart, TrendingUp, CalendarDays, Activity,
  Globe, Search, Info, AlertTriangle, ShieldCheck, RefreshCw, Sparkles,
  Link as LinkIcon, Facebook, Twitter, MessageCircle, Send, Radio, Wand2
} from 'lucide-react';
import * as mm from 'music-metadata-browser';
import { Episode, Artist, FaqItem, UserRole, SeoSettings } from './types';
import { INITIAL_EPISODES, ARTISTS as INITIAL_ARTISTS, FAQS, IMAGES } from './constants';

// --- CONFIGURATION ---
const N8N_API_URL = "https://n8n-bauerdt.duckdns.org/webhook/sound4friends-api";

// Helper function for n8n calls
const callN8n = async (action: string, payload: any = {}) => {
  try {
    const response = await fetch(N8N_API_URL, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action, ...payload }),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error(`API Error (${response.status}) for action '${action}':`, errorBody);
        throw new Error(`API call failed with status ${response.status}`);
    }
    
    const text = await response.text();
    if (!text) return null;
    
    return JSON.parse(text);

  } catch (error) {
    console.error(`Network or CORS error in action '${action}':`, error);
    return null;
  }
};

const api = {
  getEpisodes: async (): Promise<Episode[]> => {
    const data = await callN8n('get_episodes');
    if (Array.isArray(data)) {
      localStorage.setItem('s4f-episodes', JSON.stringify(data));
      return data;
    }
    const localData = localStorage.getItem('s4f-episodes');
    return localData ? JSON.parse(localData) : INITIAL_EPISODES;
  },

  saveEpisode: async (episode: Episode, isNew: boolean): Promise<Episode[]> => {
    const localEpisodes = await api.getEpisodes();
    const updatedEpisodes = isNew
      ? [{ ...episode, id: episode.id || Date.now().toString() }, ...localEpisodes]
      : localEpisodes.map(e => e.id === episode.id ? episode : e);
    
    localStorage.setItem('s4f-episodes', JSON.stringify(updatedEpisodes));
    callN8n('save_episode', { episode, isNew }).catch(err => console.error("Sync failed for saveEpisode:", err));
    return updatedEpisodes;
  },

  deleteEpisode: async (id: string): Promise<Episode[]> => {
    const localEpisodes = await api.getEpisodes();
    const updatedEpisodes = localEpisodes.filter(e => e.id !== id);
    localStorage.setItem('s4f-episodes', JSON.stringify(updatedEpisodes));
    callN8n('delete_episode', { id }).catch(err => console.error("Sync failed for deleteEpisode:", err));
    return updatedEpisodes;
  },

  getArtists: async (): Promise<Artist[]> => {
    const data = await callN8n('get_artists');
    if (Array.isArray(data)) {
      localStorage.setItem('s4f-artists', JSON.stringify(data));
      return data;
    }
    const localData = localStorage.getItem('s4f-artists');
    return localData ? JSON.parse(localData) : INITIAL_ARTISTS;
  },

  saveArtist: async (artist: Artist, isNew: boolean): Promise<Artist[]> => {
    const localArtists = await api.getArtists();
    const updatedArtists = isNew
      ? [{ ...artist, id: artist.id || Date.now().toString() }, ...localArtists]
      : localArtists.map(a => a.id === artist.id ? artist : a);
    
    localStorage.setItem('s4f-artists', JSON.stringify(updatedArtists));
    callN8n('save_artist', { artist, isNew }).catch(err => console.error("Sync failed for saveArtist:", err));
    return updatedArtists;
  },

  deleteArtist: async (id: string): Promise<Artist[]> => {
    const localArtists = await api.getArtists();
    const updatedArtists = localArtists.filter(a => a.id !== id);
    localStorage.setItem('s4f-artists', JSON.stringify(updatedArtists));
    callN8n('delete_artist', { id }).catch(err => console.error("Sync failed for deleteArtist:", err));
    return updatedArtists;
  },

  getSeo: async (): Promise<SeoSettings> => {
    const data = await callN8n('get_seo');
    const settings = Array.isArray(data) && data.length > 0 ? data[0] : null;
    if (settings && settings.title) {
      localStorage.setItem('s4f-seo', JSON.stringify(settings));
      return settings;
    }
    
    const localData = localStorage.getItem('s4f-seo');
    if (localData) {
      return JSON.parse(localData);
    }

    return {
      title: 'Sound4Friends – Der Podcast',
      description: 'Der Podcast für elektronische Musik. Jeden Monat neu, direkt aus dem Club in deine Ohren.',
      keywords: 'Podcast, Techno, House, Berlin, Nightlife',
      mainCoverUrl: IMAGES.LOGO_SQUARE,
      ogTitle: 'Sound4Friends – Der Podcast',
      ogDescription: 'Der Podcast für elektronische Musik. Jeden Monat neu, direkt aus dem Club in deine Ohren.',
      ogImageUrl: IMAGES.LOGO_SQUARE,
      siteUrl: 'https://sound4friends.de'
    };
  },

  saveSeo: async (settings: SeoSettings): Promise<SeoSettings> => {
    localStorage.setItem('s4f-seo', JSON.stringify(settings));
    callN8n('save_seo', { settings }).catch(err => console.error("Sync failed for saveSeo:", err));
    return settings;
  },

  generateAiSeo: async (field: string, currentContent: string): Promise<string> => {
    const data = await callN8n('generate_ai_seo', { field, content: currentContent });
    return data?.result || currentContent;
  },

  saveRss: async (rssContent: string): Promise<boolean> => {
    try {
      const response = await fetch('/api/save-rss', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rssContent }),
      });
      return response.ok;
    } catch (error) {
      console.error("Error calling save-rss API:", error);
      return false;
    }
  }
};

// --- HELPERS ---
const formatTime = (seconds: number) => {
  if (isNaN(seconds)) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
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
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-brand-accent transition-all hover:scale-110"><Twitter size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-brand-accent transition-all hover:scale-110"><Facebook size={20} /></a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:text-brand-accent transition-all hover:scale-110"><Instagram size={20} /></a>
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

const PlayerBar = ({ currentEpisode, isPlaying, onPlayPause, onClose, onNext, onPrevious }: PlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);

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
  return (
    <div className="min-h-screen bg-brand-dark">
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
         <div className="absolute inset-0 bg-black">
            <img src={IMAGES.HERO_1} className="w-full h-full object-cover opacity-30 animate-ken-burns" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark"></div>
         </div>
         <div className="relative z-10 text-center px-4 max-w-4xl animate-fade-in-up">
            <span className="text-brand-accent font-black tracking-[0.4em] text-xs mb-6 block uppercase">Sound4Friends Podcast</span>
            <h1 className="text-6xl md:text-8xl font-black text-white italic tracking-tighter mb-8">DEEP <span className="text-brand-accent">TECHNO</span> VIBES</h1>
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
                   <Link to={`/episode/${ep.id}`} className="block group/title">
                     <h3 className="text-xl font-bold text-white mb-4 line-clamp-1 group-hover/title:text-brand-accent transition-colors">{ep.title}</h3>
                   </Link>
                   <p className="text-gray-500 text-sm line-clamp-2 mb-8">{ep.description}</p>
                   <div className="flex gap-3">
                     <button onClick={() => onPlay(ep)} className="flex-1 py-4 bg-brand-accent text-black font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-white transition-all">Abspielen</button>
                     <Link to={`/episode/${ep.id}`} className="flex-1 py-4 bg-white/5 border border-white/10 text-white font-bold uppercase tracking-widest text-xs rounded-xl hover:bg-white/10 transition-all text-center flex items-center justify-center">Details</Link>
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

const EpisodeDetailPage = ({ episodes, onPlay }: { episodes: Episode[], onPlay: (ep: Episode) => void }) => {
  const { id } = useParams<{ id: string }>();
  const episode = episodes.find(e => e.id === id);

  if (!episode) {
    return (
      <div className="pt-40 pb-24 px-4 min-h-screen bg-brand-dark flex flex-col items-center justify-center">
        <AlertCircle size={64} className="text-red-500 mb-6" />
        <h1 className="text-3xl font-black text-white uppercase italic mb-4">Folge nicht gefunden</h1>
        <Link to="/" className="text-brand-accent hover:underline">Zurück zur Startseite</Link>
      </div>
    );
  }

  return (
    <div className="pt-40 pb-24 px-4 min-h-screen bg-brand-dark">
      <div className="max-w-5xl mx-auto">
        <Link to="/" className="inline-flex items-center text-gray-500 hover:text-white mb-12 transition-colors uppercase text-xs font-black tracking-widest">
          <ArrowLeft size={16} className="mr-2" /> Zurück zur Übersicht
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-1">
            <div className="sticky top-32">
              <div className="relative aspect-square rounded-[40px] overflow-hidden shadow-3xl border border-white/10">
                <img src={episode.imageUrl} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <button 
                  onClick={() => onPlay(episode)}
                  className="absolute bottom-8 right-8 w-20 h-20 rounded-full bg-brand-accent text-black flex items-center justify-center shadow-2xl hover:scale-110 transition-transform"
                >
                  <Play size={32} fill="currentColor" className="ml-1" />
                </button>
              </div>
              
              <div className="mt-8 space-y-4">
                <div className="flex items-center justify-between p-4 bg-brand-card rounded-2xl border border-white/5">
                  <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Dauer</span>
                  <span className="text-white font-bold">{episode.duration}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-brand-card rounded-2xl border border-white/5">
                  <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Datum</span>
                  <span className="text-white font-bold">{episode.date}</span>
                </div>
                {episode.playCount && (
                  <div className="flex items-center justify-between p-4 bg-brand-card rounded-2xl border border-white/5">
                    <span className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Wiedergaben</span>
                    <span className="text-brand-accent font-bold">{episode.playCount.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="text-brand-accent text-sm font-black uppercase tracking-[0.4em] mb-4">Episode {episode.episodeNumber || ''}</div>
            <h1 className="text-4xl md:text-6xl font-black text-white italic tracking-tighter mb-8 leading-tight uppercase">
              {episode.title}
            </h1>
            
            <div className="flex flex-wrap gap-4 mb-12">
              <button onClick={() => onPlay(episode)} className="px-8 py-4 bg-brand-accent text-black font-black uppercase tracking-widest rounded-full hover:bg-white transition-all shadow-xl flex items-center gap-2">
                <Play size={20} fill="currentColor" /> Jetzt abspielen
              </button>
              <button className="px-8 py-4 bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest rounded-full hover:bg-white/10 transition-all flex items-center gap-2">
                <Share2 size={20} /> Teilen
              </button>
            </div>

            <div className="bg-brand-card p-8 md:p-12 rounded-[40px] border border-white/5 shadow-2xl">
              <h2 className="text-xl font-bold text-white uppercase italic mb-8 border-b border-white/5 pb-4">Über diese Folge</h2>
              <div className="prose prose-invert max-w-none">
                <p className="text-gray-300 text-lg leading-relaxed whitespace-pre-wrap">
                  {episode.description}
                </p>
              </div>
              
              <div className="mt-12 pt-12 border-t border-white/5 grid grid-cols-2 gap-8">
                <div>
                  <h4 className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-4">Host / Artist</h4>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-accent/20 flex items-center justify-center text-brand-accent">
                      <Mic2 size={20} />
                    </div>
                    <span className="text-white font-bold">{episode.author || 'Sound4Friends Crew'}</span>
                  </div>
                </div>
                <div>
                  <h4 className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-4">Kategorie</h4>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400">
                      <Music2 size={20} />
                    </div>
                    <span className="text-white font-bold uppercase text-xs tracking-widest">{episode.episodeType || 'Full'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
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
           <form className="space-y-6">
              <input placeholder="Dein Name" className="w-full bg-black/40 border border-white/5 rounded-2xl p-5 text-white focus:border-brand-accent outline-none" />
              <input type="email" placeholder="Deine E-Mail" className="w-full bg-black/40 border border-white/5 rounded-2xl p-5 text-white focus:border-brand-accent outline-none" />
              <textarea placeholder="Deine Nachricht..." className="w-full bg-black/40 border border-white/5 rounded-2xl p-5 text-white h-40 focus:border-brand-accent outline-none resize-none" />
              <button className="w-full py-5 bg-brand-accent text-black font-black uppercase tracking-widest rounded-2xl hover:bg-white transition-all shadow-xl">Nachricht senden</button>
           </form>
        </div>
      </div>
    </div>
  );
};

const SimplePage = ({ title, content }: { title: string, content: React.ReactNode }) => (
  <div className="pt-40 pb-24 px-4 min-h-screen bg-brand-dark"><div className="max-w-3xl mx-auto"><h1 className="text-4xl font-black text-white mb-10 italic uppercase border-b border-white/5 pb-6">{title}</h1><div className="prose prose-invert prose-lg text-gray-400">{content}</div></div></div>
);

// --- ADMIN DASHBOARD ---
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

const AdminDashboard = ({ episodes, artists, onLogout, onSaveEpisode, onDeleteEpisode }: { 
  episodes: Episode[], 
  artists: Artist[], 
  onLogout: () => void,
  onSaveEpisode: (ep: Episode, isNew: boolean) => Promise<void>,
  onDeleteEpisode: (id: string) => Promise<void>
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentEdit, setCurrentEdit] = useState<Episode | null>(null);
  const [activeTab, setActiveTab] = useState<'episodes' | 'seo'>('episodes');
  const [seoSettings, setSeoSettings] = useState<SeoSettings | null>(null);
  const [isSavingSeo, setIsSavingSeo] = useState(false);

  useEffect(() => {
    const loadSeo = async () => {
      const settings = await api.getSeo();
      setSeoSettings(settings);
    };
    loadSeo();
  }, []);

  const handleEdit = (ep: Episode) => {
    setCurrentEdit(ep);
    setIsEditing(true);
  };

  const handleAddNew = () => {
    setCurrentEdit({
      id: '',
      title: '',
      description: '',
      audioUrl: '',
      imageUrl: IMAGES.HERO_1,
      date: new Date().toISOString().split('T')[0],
      duration: '00:00',
      playCount: 0,
      season: new Date().getFullYear(),
      episodeNumber: episodes.length + 1,
      episodeType: 'full',
      explicit: false,
      author: 'Sound4Friends Crew',
      genre: 'Electronic'
    });
    setIsEditing(true);
  };

  const handleSave = async (ep: Episode) => {
    await onSaveEpisode(ep, !ep.id || ep.id === '');
    setIsEditing(false);
    setCurrentEdit(null);
  };

  const handleSaveSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seoSettings) return;
    setIsSavingSeo(true);
    await api.saveSeo(seoSettings);
    setIsSavingSeo(false);
    alert('SEO Einstellungen gespeichert!');
  };

  const generateRss = async () => {
    if (!seoSettings) return;
    
    const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" 
    xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" 
    xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${seoSettings.title}</title>
    <link>${seoSettings.siteUrl || ''}</link>
    <language>${seoSettings.language || 'de-de'}</language>
    <itunes:author>${seoSettings.itunesAuthor || ''}</itunes:author>
    <description>${seoSettings.description}</description>
    <itunes:type>episodic</itunes:type>
    <itunes:owner>
      <itunes:name>${seoSettings.itunesOwnerName || ''}</itunes:name>
      <itunes:email>${seoSettings.itunesOwnerEmail || ''}</itunes:email>
    </itunes:owner>
    <itunes:image href="${seoSettings.mainCoverUrl}" />
    <itunes:category text="${seoSettings.itunesCategory || 'Music'}" />
    <itunes:explicit>${seoSettings.itunesExplicit ? 'yes' : 'no'}</itunes:explicit>
    ${episodes.map(ep => `
    <item>
      <itunes:episodeType>${ep.episodeType || 'full'}</itunes:episodeType>
      <itunes:episode>${ep.episodeNumber || ''}</itunes:episode>
      <itunes:season>${ep.season || ''}</itunes:season>
      <title>${ep.title}</title>
      <itunes:author>${ep.author || seoSettings.itunesAuthor || ''}</itunes:author>
      <itunes:subtitle>${ep.description.substring(0, 255)}</itunes:subtitle>
      <itunes:summary>${ep.description}</itunes:summary>
      <description>${ep.description}</description>
      <itunes:image href="${ep.imageUrl}" />
      <enclosure length="0" type="audio/mpeg" url="${ep.audioUrl}" />
      <guid isPermaLink="false">${ep.id}</guid>
      <pubDate>${new Date(ep.date).toUTCString()}</pubDate>
      <itunes:duration>${ep.duration}</itunes:duration>
      <itunes:explicit>${ep.explicit ? 'yes' : 'no'}</itunes:explicit>
    </item>`).join('')}
  </channel>
</rss>`;

    const success = await api.saveRss(rss);
    if (success) {
      alert('RSS Feed wurde erfolgreich unter /rss/feed.rss aktualisiert!');
    } else {
      alert('Fehler beim Aktualisieren des RSS Feeds.');
    }
  };

  if (isEditing && currentEdit) {
    return (
      <div className="pt-32 pb-24 px-4 min-h-screen bg-brand-dark">
        <div className="max-w-4xl mx-auto">
          <button onClick={() => setIsEditing(false)} className="flex items-center text-gray-500 hover:text-white mb-8 uppercase text-xs font-black tracking-widest">
            <ArrowLeft size={16} className="mr-2" /> Zurück zum Dashboard
          </button>
          <div className="bg-brand-card p-8 md:p-12 rounded-[40px] border border-white/5 shadow-3xl">
            <h2 className="text-3xl font-black text-white italic mb-10 uppercase tracking-tighter">
              {currentEdit.id ? 'Episode bearbeiten' : 'Neue Episode'}
            </h2>
            <EpisodeForm episode={currentEdit} onSave={handleSave} onCancel={() => setIsEditing(false)} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 px-4 min-h-screen bg-brand-dark">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h1 className="text-4xl font-black text-white italic uppercase tracking-tighter">Admin Dashboard</h1>
          <div className="flex items-center gap-6">
            <button onClick={generateRss} className="flex items-center gap-2 text-brand-accent hover:text-white font-bold uppercase text-xs tracking-widest transition-colors"><Rss size={16}/> RSS Feed Generieren</button>
            <button onClick={onLogout} className="flex items-center gap-2 text-red-500 hover:text-red-400 font-bold uppercase text-sm"><LogOut size={16}/> Logout</button>
          </div>
        </div>

        <div className="flex gap-4 mb-12 border-b border-white/5 pb-4">
          <button onClick={() => setActiveTab('episodes')} className={`px-6 py-2 font-black uppercase tracking-widest text-sm transition-all ${activeTab === 'episodes' ? 'text-brand-accent border-b-2 border-brand-accent' : 'text-gray-500 hover:text-white'}`}>Episoden</button>
          <button onClick={() => setActiveTab('seo')} className={`px-6 py-2 font-black uppercase tracking-widest text-sm transition-all ${activeTab === 'seo' ? 'text-brand-accent border-b-2 border-brand-accent' : 'text-gray-500 hover:text-white'}`}>SEO & Podcast Info</button>
        </div>

        {activeTab === 'episodes' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
               <div className="bg-brand-card p-8 rounded-3xl border border-white/5"><div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Episoden</div><div className="text-4xl font-black text-white">{episodes.length}</div></div>
               <div className="bg-brand-card p-8 rounded-3xl border border-white/5"><div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Artists</div><div className="text-4xl font-black text-white">{artists.length}</div></div>
               <div className="bg-brand-card p-8 rounded-3xl border border-white/5"><div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Wiedergaben</div><div className="text-4xl font-black text-brand-accent">
                 {episodes.reduce((acc, ep) => acc + (ep.playCount || 0), 0).toLocaleString()}
               </div></div>
            </div>
            <div className="bg-brand-card rounded-[40px] border border-white/5 overflow-hidden">
               <div className="p-8 border-b border-white/5 flex justify-between items-center">
                  <h2 className="text-xl font-bold text-white uppercase tracking-tight italic">Letzte Episoden</h2>
                  <button onClick={handleAddNew} className="bg-white text-black px-6 py-2 rounded-full font-bold uppercase text-[10px] tracking-widest hover:bg-brand-accent transition-all">Neue Episode</button>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                     <thead><tr className="text-gray-500 text-[10px] uppercase font-bold tracking-widest border-b border-white/5"><th className="p-8">Titel</th><th className="p-8">Datum</th><th className="p-8">Plays</th><th className="p-8">Aktion</th></tr></thead>
                     <tbody className="text-sm text-gray-300">
                        {episodes.map(ep => (
                          <tr key={ep.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                             <td className="p-8 font-bold text-white">{ep.title}</td>
                             <td className="p-8">{ep.date}</td>
                             <td className="p-8">{ep.playCount}</td>
                             <td className="p-8 flex gap-4">
                               <button onClick={() => handleEdit(ep)} className="text-brand-accent hover:text-white transition-colors"><Edit size={16}/></button>
                               <button onClick={() => onDeleteEpisode(ep.id)} className="text-red-500 hover:text-white transition-colors"><Trash2 size={16}/></button>
                             </td>
                          </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
          </>
        ) : (
          <div className="bg-brand-card p-8 md:p-12 rounded-[40px] border border-white/5 shadow-2xl">
            <h2 className="text-2xl font-black text-white italic mb-10 uppercase tracking-tighter">Podcast SEO & iTunes Settings</h2>
            {seoSettings && (
              <form onSubmit={handleSaveSeo} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Podcast Titel</label>
                    <input value={seoSettings.title} onChange={e => setSeoSettings({...seoSettings, title: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">iTunes Author</label>
                    <input value={seoSettings.itunesAuthor || ''} onChange={e => setSeoSettings({...seoSettings, itunesAuthor: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">iTunes Kategorie</label>
                    <input value={seoSettings.itunesCategory || ''} onChange={e => setSeoSettings({...seoSettings, itunesCategory: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Sprache (z.B. de-de)</label>
                    <input value={seoSettings.language || ''} onChange={e => setSeoSettings({...seoSettings, language: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Owner Name</label>
                    <input value={seoSettings.itunesOwnerName || ''} onChange={e => setSeoSettings({...seoSettings, itunesOwnerName: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Owner E-Mail</label>
                    <input value={seoSettings.itunesOwnerEmail || ''} onChange={e => setSeoSettings({...seoSettings, itunesOwnerEmail: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Podcast Beschreibung</label>
                  <textarea value={seoSettings.description} onChange={e => setSeoSettings({...seoSettings, description: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white h-32 focus:border-brand-accent outline-none resize-none" />
                </div>
                <button type="submit" disabled={isSavingSeo} className="w-full py-5 bg-brand-accent text-black font-black uppercase tracking-widest rounded-2xl hover:bg-white transition-all shadow-xl disabled:opacity-50">
                  {isSavingSeo ? 'Speichert...' : 'SEO Einstellungen Speichern'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const EpisodeForm = ({ episode, onSave, onCancel }: { episode: Episode, onSave: (ep: Episode) => void, onCancel: () => void }) => {
  const [formData, setFormData] = useState<Episode>({ ...episode });
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeAudio = async (url: string) => {
    if (!url || !url.match(/\.(mp3|wav|m4a|ogg)$/i)) return;
    
    setIsAnalyzing(true);
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const metadata = await mm.parseBlob(blob);
      
      const { common, format } = metadata;
      
      const durationSeconds = format.duration || 0;
      const mins = Math.floor(durationSeconds / 60);
      const secs = Math.floor(durationSeconds % 60);
      const durationStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

      setFormData(prev => ({
        ...prev,
        title: common.title || prev.title,
        author: common.artist || prev.author,
        genre: common.genre?.[0] || prev.genre,
        duration: durationStr !== '00:00' ? durationStr : prev.duration
      }));
    } catch (error) {
      console.error("Error analyzing audio:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const newValue = type === 'number' ? parseFloat(value) : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));

    if (name === 'audioUrl') {
      analyzeAudio(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Titel</label>
          <input name="title" value={formData.title} onChange={handleChange} required className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Datum</label>
          <input name="date" type="date" value={formData.date} onChange={handleChange} required className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
        </div>
        <div className="space-y-2 relative">
          <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Audio URL</label>
          <div className="relative">
            <input name="audioUrl" value={formData.audioUrl} onChange={handleChange} required className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none pr-12" />
            {isAnalyzing && <Loader2 size={20} className="absolute right-4 top-4 animate-spin text-brand-accent" />}
            {!isAnalyzing && formData.audioUrl && <Wand2 size={20} className="absolute right-4 top-4 text-brand-accent/50" />}
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Bild URL</label>
          <input name="imageUrl" value={formData.imageUrl} onChange={handleChange} required className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Künstler / Artist</label>
          <input name="author" value={formData.author || ''} onChange={handleChange} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Genre</label>
          <input name="genre" value={formData.genre || ''} onChange={handleChange} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Dauer (MM:SS)</label>
          <input name="duration" value={formData.duration} onChange={handleChange} required className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none" />
        </div>
        <div className="space-y-2">
          <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Episode Typ</label>
          <select name="episodeType" value={formData.episodeType} onChange={handleChange} className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white focus:border-brand-accent outline-none">
            <option value="full">Full</option>
            <option value="trailer">Trailer</option>
            <option value="bonus">Bonus</option>
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-gray-500 text-[10px] font-black uppercase tracking-widest ml-2">Beschreibung</label>
        <textarea name="description" value={formData.description} onChange={handleChange} required className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white h-32 focus:border-brand-accent outline-none resize-none" />
      </div>
      <div className="flex gap-4 pt-4">
        <button type="submit" className="flex-1 py-4 bg-brand-accent text-black font-black uppercase tracking-widest rounded-2xl hover:bg-white transition-all shadow-xl">Speichern</button>
        <button type="button" onClick={onCancel} className="flex-1 py-4 bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-white/10 transition-all">Abbrechen</button>
      </div>
    </form>
  );
};

// --- APP COMPONENT ---
const App = () => {
  const [userRole, setUserRole] = useState<UserRole>(UserRole.GUEST);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Player state
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setEpisodes(await api.getEpisodes());
      setArtists(await api.getArtists());
      setIsLoading(false);
    };
    loadData();
  }, []);

  const handlePlay = (ep: Episode) => {
    if (currentEpisode?.id === ep.id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentEpisode(ep);
      setIsPlaying(true);
    }
  };

  const handleSaveEpisode = async (ep: Episode, isNew: boolean) => {
    const updated = await api.saveEpisode(ep, isNew);
    setEpisodes(updated);
  };

  const handleDeleteEpisode = async (id: string) => {
    if (window.confirm('Diese Episode wirklich löschen?')) {
      const updated = await api.deleteEpisode(id);
      setEpisodes(updated);
    }
  };

  return (
    <HashRouter>
      <div className="font-sans text-gray-200 antialiased selection:bg-brand-accent selection:text-black bg-brand-dark min-h-screen">
        <Navbar userRole={userRole} />

        <Routes>
          <Route path="/" element={<HomePage episodes={episodes} onPlay={handlePlay} isLoading={isLoading} />} />
          <Route path="/episode/:id" element={<EpisodeDetailPage episodes={episodes} onPlay={handlePlay} />} />
          <Route path="/artists" element={<ArtistsPage artists={artists} />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/kontakt" element={<ContactPage />} />
          
          <Route path="/impressum" element={<SimplePage title="Impressum" content={<p>Angaben gemäß § 5 TMG...<br/>Sound4Friends<br/>Musterstraße 1<br/>12345 Berlin</p>} />} />
          <Route path="/datenschutz" element={<SimplePage title="Datenschutz" content={<p>Datenschutzerklärung...<br/>Wir nehmen den Schutz Ihrer Daten ernst.</p>} />} />

          {/* Admin Routes */}
          <Route path="/admin" element={userRole === UserRole.ADMIN ? <Navigate to="/admin/dashboard" /> : <AdminLogin onLogin={() => setUserRole(UserRole.ADMIN)} />} />
          <Route path="/admin/dashboard" element={userRole === UserRole.ADMIN ? <AdminDashboard episodes={episodes} artists={artists} onLogout={() => setUserRole(UserRole.GUEST)} onSaveEpisode={handleSaveEpisode} onDeleteEpisode={handleDeleteEpisode} /> : <Navigate to="/admin" />} />
        </Routes>

        <Footer />
        <PlayerBar currentEpisode={currentEpisode} isPlaying={isPlaying} onPlayPause={() => setIsPlaying(!isPlaying)} onClose={() => { setIsPlaying(false); setCurrentEpisode(null); }} />
      </div>
    </HashRouter>
  );
};

export default App;
