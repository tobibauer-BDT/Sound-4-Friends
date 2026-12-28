
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useParams } from 'react-router-dom';
import {
  Play, Pause, Menu, X, Instagram, Music, Mic2, Mail, SkipBack, SkipForward,
  Volume2, VolumeX, Loader2, Share2, ArrowLeft, Music2, AlertCircle, Facebook, Twitter
} from 'lucide-react';
import { Episode, Artist, UserRole } from './types';
import { ARTISTS as INITIAL_ARTISTS, FAQS, IMAGES } from './constants';
import { PodcastAdmin } from './components/PodcastAdmin';
import type { PodcastData, PodcastShow } from './server/podcast';
import { podcastMetadata } from './shared/metadata';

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
  getPodcast: async (): Promise<PodcastData> => {
    let response: Response;
    try {
      response = await fetch('/api/podcast');
    } catch {
      throw new Error('Der Podcastserver ist nicht erreichbar. Bitte prüfe, ob er gestartet ist.');
    }
    if (!response.ok) throw new Error(`Podcastdaten konnten nicht geladen werden (${response.status}).`);
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('Der Podcastserver ist veraltet. Bitte den Entwicklungsserver neu starten.');
    }
    return response.json();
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
};

// --- HELPERS ---
const formatTime = (seconds: number) => {
  if (isNaN(seconds)) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// --- COMPONENTS ---

const PageMetadata = ({ show, episodes }: { show: PodcastShow | null; episodes: Episode[] }) => {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!show) return;
    const match = /^\/episode\/([a-zA-Z0-9_-]+)\/?$/.exec(pathname);
    const episode = match ? episodes.find(ep => ep.id === match[1]) : undefined;
    if (pathname !== '/' && !episode) {
      document.title = show.title;
      document.querySelector('link[rel="canonical"]')?.remove();
      document.querySelector('script[type="application/ld+json"]')?.remove();
      let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
      if (!robots) {
        robots = document.createElement('meta');
        robots.name = 'robots';
        document.head.appendChild(robots);
      }
      robots.content = 'noindex';
      return;
    }

    document.querySelector('meta[name="robots"]')?.remove();
    const metadata = podcastMetadata(show, episode);
    document.title = metadata.title;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = metadata.url;
    const setMeta = (attribute: 'name' | 'property', name: string, value: string) => {
      let tag = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, name);
        document.head.appendChild(tag);
      }
      tag.content = value;
    };
    setMeta('name', 'description', metadata.description);
    setMeta('property', 'og:title', metadata.title);
    setMeta('property', 'og:description', metadata.socialDescription);
    setMeta('property', 'og:url', metadata.url);
    setMeta('property', 'og:image', metadata.socialImage);
    setMeta('property', 'og:image:width', '1200');
    setMeta('property', 'og:image:height', '630');
    setMeta('property', 'og:image:type', 'image/jpeg');
    setMeta('property', 'og:image:alt', metadata.title);
    setMeta('property', 'og:site_name', show.title);
    setMeta('property', 'og:locale', metadata.locale);
    setMeta('property', 'og:type', 'website');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', metadata.title);
    setMeta('name', 'twitter:description', metadata.socialDescription);
    setMeta('name', 'twitter:image', metadata.socialImage);
    setMeta('name', 'twitter:image:alt', metadata.title);
    let structured = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
    if (!structured) {
      structured = document.createElement('script');
      structured.type = 'application/ld+json';
      document.head.appendChild(structured);
    }
    structured.textContent = JSON.stringify(metadata.structured);
  }, [show, episodes, pathname]);

  return null;
};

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
          <Link to="/"><img src={IMAGES.LOGO_WIDE} alt="Sound4Friends – Startseite" className="h-10 w-auto transition-transform hover:scale-105" /></Link>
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
           <img src={IMAGES.LOGO_WIDE} alt="Sound4Friends" className="h-12 w-auto" />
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
  const sortedEpisodes = useMemo(
    () => [...episodes].sort((a, b) => (b.episodeNumber || 0) - (a.episodeNumber || 0)),
    [episodes]
  );
  const featuredEpisode = sortedEpisodes.find(ep => ep.audioUrl) || sortedEpisodes[0];

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#080808] flex items-center justify-center">
        <Loader2 className="animate-spin text-brand-accent" size={40} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808]">
      <section className="relative min-h-[72vh] pt-28 flex items-end overflow-hidden">
        <img src={IMAGES.HEADER} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/20" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 pb-12 md:pb-16">
          <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] items-end gap-10">
            <div className="animate-fade-in-up">
              <img src={IMAGES.LOGO_WIDE} alt="Sound4Friends" className="h-12 md:h-16 w-auto mb-8" />
              <p className="text-brand-accent text-xs md:text-sm font-black uppercase tracking-[0.38em] mb-5">Electronic Music Podcast</p>
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-white italic leading-[0.85] tracking-tighter uppercase mb-7">
                Sound.<br /><span className="text-brand-accent">Friends.</span>
              </h1>
              <p className="max-w-xl text-gray-300 text-base md:text-lg leading-relaxed">
                B2B-Sessions, Club-Vibes und elektronische Musik direkt in deine Ohren.
              </p>
            </div>
            <div className="hidden lg:block">
              <img
                src={sortedEpisodes[0]?.imageUrl || IMAGES.MAIN_COVER}
                alt={sortedEpisodes[0]?.title || "Sound4Friends"}
                className="w-full aspect-square rounded-[28px] object-cover shadow-[0_30px_80px_rgba(0,0,0,0.55)] border border-white/10"
              />
            </div>
          </div>
        </div>
      </section>

      {featuredEpisode && (
        <section className="px-5 sm:px-8 -mt-2 relative z-20">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-[180px_minmax(0,1fr)] lg:grid-cols-[220px_minmax(0,1fr)] gap-6 md:gap-8 items-center bg-[#111]/95 backdrop-blur-xl border border-white/10 rounded-[28px] p-5 md:p-7 shadow-2xl">
              <img src={featuredEpisode.imageUrl} alt={featuredEpisode.title} className="w-full aspect-square rounded-2xl object-cover" />
              <div className="min-w-0">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-brand-accent text-[10px] font-black uppercase tracking-[0.28em]">Aktuelle Folge</span>
                  {featuredEpisode.episodeNumber && <span className="text-gray-600 text-[10px] font-bold">#{featuredEpisode.episodeNumber}</span>}
                </div>
                <h2 className="text-2xl md:text-4xl font-black text-white uppercase italic tracking-tight mb-3 truncate">{featuredEpisode.title}</h2>
                <p className="text-gray-400 text-sm md:text-base leading-relaxed mb-6 line-clamp-2">{featuredEpisode.description}</p>
                {featuredEpisode.audioUrl ? (
                  <button onClick={() => onPlay(featuredEpisode)} className="inline-flex items-center gap-3 px-7 py-4 rounded-full bg-brand-accent text-black text-xs font-black uppercase tracking-widest hover:bg-white transition-colors">
                    <Play size={18} fill="currentColor" /> Jetzt hören
                  </button>
                ) : (
                  <span className="inline-flex items-center px-6 py-3 rounded-full border border-white/10 text-gray-500 text-xs font-black uppercase tracking-widest">Audio folgt</span>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="px-5 sm:px-8 py-20 md:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-8 border-b border-white/10 pb-5">
            <div>
              <p className="text-brand-accent text-[10px] font-black uppercase tracking-[0.32em] mb-2">Archiv</p>
              <h2 className="text-3xl md:text-5xl font-black text-white uppercase italic tracking-tight">Alle Folgen</h2>
            </div>
            <span className="text-gray-600 text-xs font-bold uppercase tracking-widest">{sortedEpisodes.length} Episoden</span>
          </div>
          <div className="divide-y divide-white/10">
            {sortedEpisodes.map((ep) => (
              <article key={ep.id} className="group grid grid-cols-[72px_minmax(0,1fr)_48px] md:grid-cols-[96px_minmax(0,1fr)_160px_48px] gap-4 md:gap-6 items-center py-5 md:py-7">
                <Link to={`/episode/${ep.id}`} className="block aspect-square overflow-hidden rounded-xl bg-black border border-white/5">
                  <img src={ep.imageUrl} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </Link>
                <div className="min-w-0">
                  <div className="flex items-center gap-3 mb-1.5">
                    <span className="text-brand-accent text-[10px] font-black uppercase tracking-[0.22em]">Folge {ep.episodeNumber || "–"}</span>
                    {ep.date && <span className="text-gray-600 text-[10px]">{ep.date}</span>}
                  </div>
                  <Link to={`/episode/${ep.id}`}><h3 className="text-base md:text-xl font-bold text-white truncate group-hover:text-brand-accent transition-colors">{ep.title}</h3></Link>
                  <p className="hidden md:block text-gray-500 text-sm mt-2 line-clamp-1">{ep.description}</p>
                </div>
                <div className="hidden md:flex justify-end items-center">
                  {ep.duration ? <span className="text-gray-500 text-xs font-mono">{ep.duration}</span> : <span className="text-gray-700 text-[10px] uppercase font-bold">{ep.audioUrl ? "Verfügbar" : "Demnächst"}</span>}
                </div>
                {ep.audioUrl ? (
                  <button onClick={() => onPlay(ep)} className="w-11 h-11 md:w-12 md:h-12 rounded-full border border-white/10 bg-white/5 text-white flex items-center justify-center hover:bg-brand-accent hover:border-brand-accent hover:text-black transition-all" aria-label={`${ep.title} abspielen`}>
                    <Play size={18} fill="currentColor" />
                  </button>
                ) : (
                  <div className="w-11 h-11 md:w-12 md:h-12 rounded-full border border-white/5 text-gray-700 flex items-center justify-center"><Play size={16} /></div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};

const EpisodeDetailPage = ({ episodes, show, onPlay, isLoading }: { episodes: Episode[], show: PodcastShow | null, onPlay: (ep: Episode) => void, isLoading: boolean }) => {
  const { id } = useParams<{ id: string }>();
  const episode = episodes.find(e => e.id === id);
  const [shareLabel, setShareLabel] = useState('Teilen');
  const shareTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(shareTimer.current), []);

  const shareEpisode = () => {
    if (!show || !episode) return;
    const metadata = podcastMetadata(show, episode);
    const finish = (label: string) => {
      setShareLabel(label);
      window.clearTimeout(shareTimer.current);
      shareTimer.current = window.setTimeout(() => setShareLabel('Teilen'), 2000);
    };
    const copyLink = async () => {
      try {
        await navigator.clipboard.writeText(metadata.url);
        finish('Link kopiert');
      } catch {
        finish('Link nicht kopiert');
      }
    };
    if (!navigator.share) {
      void copyLink();
      return;
    }
    navigator.share({ title: metadata.title, text: metadata.socialDescription, url: metadata.url })
      .catch(error => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        void copyLink();
      });
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-brand-accent" size={40} /></div>;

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
                  disabled={!episode.audioUrl}
                  aria-label="Folge abspielen"
                  className="absolute bottom-8 right-8 w-20 h-20 rounded-full bg-brand-accent text-black flex items-center justify-center shadow-2xl hover:scale-110 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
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
              <button onClick={() => onPlay(episode)} disabled={!episode.audioUrl} className="px-8 py-4 bg-brand-accent text-black font-black uppercase tracking-widest rounded-full hover:bg-white transition-all shadow-xl flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
                <Play size={20} fill="currentColor" /> {episode.audioUrl ? 'Jetzt abspielen' : 'Audio nicht verfügbar'}
              </button>
              <button
                type="button"
                onClick={shareEpisode}
                disabled={!show}
                aria-live="polite"
                className="px-8 py-4 bg-white/5 border border-white/10 text-white font-black uppercase tracking-widest rounded-full hover:bg-white/10 transition-all flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Share2 size={20} /> {shareLabel}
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

// --- APP COMPONENT ---
const App = () => {
  const userRole = UserRole.GUEST;
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [show, setShow] = useState<PodcastShow | null>(null);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  
  // Player state
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await api.getPodcast();
        setEpisodes(data.episodes);
        setShow(data.show);
        const latestPlayable = [...data.episodes]
          .sort((a, b) => (b.episodeNumber || 0) - (a.episodeNumber || 0))
          .find(ep => ep.audioUrl);
        setCurrentEpisode(latestPlayable || null);
      } catch (error) {
        console.error('Podcastdaten konnten nicht geladen werden:', error);
        setLoadError(error instanceof Error ? error.message : 'Die Podcastdaten konnten nicht geladen werden. Bitte versuche es später erneut.');
      } finally {
        setIsLoading(false);
      }
      setArtists(await api.getArtists());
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

  const handleNextEpisode = () => {
    const playableEpisodes = [...episodes]
      .filter(ep => ep.audioUrl)
      .sort((a, b) => (b.episodeNumber || 0) - (a.episodeNumber || 0));
    if (!playableEpisodes.length) return;
    const currentIndex = playableEpisodes.findIndex(ep => ep.id === currentEpisode?.id);
    const nextEpisode = playableEpisodes[(currentIndex + 1) % playableEpisodes.length];
    setCurrentEpisode(nextEpisode);
    setIsPlaying(true);
  };

  const handlePreviousEpisode = () => {
    const playableEpisodes = [...episodes]
      .filter(ep => ep.audioUrl)
      .sort((a, b) => (b.episodeNumber || 0) - (a.episodeNumber || 0));
    if (!playableEpisodes.length) return;
    const currentIndex = playableEpisodes.findIndex(ep => ep.id === currentEpisode?.id);
    const previousIndex = currentIndex <= 0 ? playableEpisodes.length - 1 : currentIndex - 1;
    setCurrentEpisode(playableEpisodes[previousIndex]);
    setIsPlaying(true);
  };

  return (
    <BrowserRouter>
      <div className="font-sans text-gray-200 antialiased selection:bg-brand-accent selection:text-black bg-brand-dark min-h-screen">
        <PageMetadata show={show} episodes={episodes} />
        <Navbar userRole={userRole} />

        {loadError ? <main className="min-h-screen px-6 pt-40 text-center" role="alert">{loadError}</main> : <Routes>
          <Route path="/" element={<HomePage episodes={episodes} onPlay={handlePlay} isLoading={isLoading} />} />
          <Route path="/episode/:id" element={<EpisodeDetailPage episodes={episodes} show={show} onPlay={handlePlay} isLoading={isLoading} />} />
          <Route path="/artists" element={<ArtistsPage artists={artists} />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/kontakt" element={<ContactPage />} />
          
          <Route path="/impressum" element={<SimplePage title="Impressum" content={<p>Angaben gemäß § 5 TMG...<br/>Sound4Friends<br/>Musterstraße 1<br/>12345 Berlin</p>} />} />
          <Route path="/datenschutz" element={<SimplePage title="Datenschutz" content={<p>Datenschutzerklärung...<br/>Wir nehmen den Schutz Ihrer Daten ernst.</p>} />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<PodcastAdmin episodes={episodes} show={show} />} />
          <Route path="/admin/dashboard" element={<PodcastAdmin episodes={episodes} show={show} />} />
        </Routes>}

        <Footer />
        <PlayerBar
          currentEpisode={currentEpisode}
          isPlaying={isPlaying}
          onPlayPause={() => setIsPlaying(!isPlaying)}
          onClose={() => { setIsPlaying(false); setCurrentEpisode(null); }}
          onNext={handleNextEpisode}
          onPrevious={handlePreviousEpisode}
        />
      </div>
    </BrowserRouter>
  );
};

export default App;
