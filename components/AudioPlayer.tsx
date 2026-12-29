import React, { useRef, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePodcast } from '../contexts/PodcastContext';
import { Play, Pause, Volume2, VolumeX, SkipBack, SkipForward, Share2, X, ChevronUp, ChevronDown } from 'lucide-react';

export const AudioPlayer: React.FC = () => {
  const { currentTrack, closePlayer, togglePlay, isPlaying } = usePodcast();
  const location = useLocation();
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [shareMessage, setShareMessage] = useState('');

  // Determine if the player should be visible
  const isVisible = !location.pathname.startsWith('/admin') && !!currentTrack;

  // Reset expansion when track changes or player closes
  useEffect(() => {
      if (!isVisible) setIsExpanded(false);
  }, [isVisible]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsExpanded(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
    setShareMessage('');
  }, [currentTrack?.id]);

  useEffect(() => {
    if (!shareMessage) return;
    const timeout = window.setTimeout(() => setShareMessage(''), 4000);
    return () => window.clearTimeout(timeout);
  }, [shareMessage]);

  // Handle Playback State changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !isVisible || !currentTrack) return;

    if (isPlaying) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                if (error.name !== 'AbortError') {
                    console.error("Playback error:", error);
                }
            });
        }
    } else {
        audio.pause();
    }
  }, [isPlaying, currentTrack, isVisible]);

  // Handle Mute State
  useEffect(() => {
      if (audioRef.current) {
          audioRef.current.muted = isMuted;
      }
  }, [isMuted]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      const audioDuration = audioRef.current.duration;
      setDuration(Number.isFinite(audioDuration) ? audioDuration : 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const skip = (seconds: number) => {
      const audio = audioRef.current;
      if (audio) {
          const end = Number.isFinite(audio.duration) ? audio.duration : Infinity;
          const time = Math.max(0, Math.min(audio.currentTime + seconds, end));
          audio.currentTime = time;
          setCurrentTime(time);
      }
  };

  const handleShare = async () => {
    if (!currentTrack) return;
    const url = new URL(`/episode/${encodeURIComponent(currentTrack.slug)}`, window.location.origin).href;
    setShareMessage('');

    try {
      if (navigator.share) {
        await navigator.share({ title: currentTrack.title, url });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setShareMessage('Link kopiert');
      } else {
        setShareMessage('Teilen ist in diesem Browser nicht verfügbar.');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      console.error('Teilen fehlgeschlagen:', error);
      setShareMessage('Teilen fehlgeschlagen.');
    }
  };
  
  const handleTrackEnd = () => {
      togglePlay(false);
  };

  const handleError = (e: React.SyntheticEvent<HTMLAudioElement, Event>) => {
      console.error("Audio playback error", e.currentTarget.error);
  };

  const formatTime = (time: number) => {
    if (!Number.isFinite(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  if (!isVisible || !currentTrack) return null;

  return (
    <>
        {/* Backdrop for Expanded Mode on Mobile */}
        {isExpanded && (
            <div 
                className="fixed inset-0 bg-black/80 z-40 md:hidden backdrop-blur-xs"
                onClick={() => setIsExpanded(false)}
            />
        )}

        {/* Main Player Container */}
        <div 
            className={`
                fixed bottom-4 left-4 right-4 mx-auto max-w-3xl z-50 bg-[#0a0a0a]/95 backdrop-blur-xl border border-gray-800 rounded-2xl
                transition-all duration-300 ease-in-out shadow-[0_5px_30px_rgba(0,0,0,0.5)]
                ${isExpanded ? 'h-auto max-h-[calc(100dvh-2rem)] overflow-y-auto pb-8' : 'h-16 md:h-20 overflow-hidden'}
            `}
        >
        <audio
            ref={audioRef}
            src={currentTrack.audioUrl}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleTrackEnd}
            onError={handleError}
        />
        
        {/* Progress Bar (Visible in Collapsed Mode) */}
        {!isExpanded && (
            <div className="absolute top-0 left-0 w-full h-4 flex items-center cursor-pointer group z-10 focus-within:ring-2 focus-within:ring-inset focus-within:ring-accent">
                <div className="w-full h-1.5 bg-gray-800">
                    <div
                        className="h-full bg-accent transition-all duration-100 relative"
                        style={{ width: `${(Math.min(currentTime, duration) / (duration || 1)) * 100}%` }}
                    >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 shadow-sm pointer-events-none transition-opacity"></div>
                    </div>
                </div>
                <input
                    type="range"
                    min="0"
                    max={duration || 100}
                    value={duration ? Math.min(currentTime, duration) : 0}
                    onChange={handleSeek}
                    disabled={!duration}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    aria-label="Wiedergabeposition"
                    aria-valuetext={`${formatTime(currentTime)} von ${formatTime(duration)}`}
                />
            </div>
        )}

        {/* Content Container */}
        <div className="container mx-auto px-4 h-full flex flex-col md:flex-row justify-center md:justify-between">
            
            {/* 1. COMPACT ROW (Visible always on Desktop, top on Mobile) */}
            <div className={`flex items-center justify-between gap-4 w-full ${isExpanded ? 'pt-4 md:pt-0 mb-6 md:mb-0' : 'h-full'}`}>
                
                {/* Info Section */}
                <div className="flex flex-1 items-center gap-3 min-w-0 overflow-hidden" onClick={() => !isExpanded && window.innerWidth < 768 && setIsExpanded(true)}>
                    {currentTrack.image && (
                        <img 
                            src={currentTrack.image} 
                            alt={currentTrack.title} 
                            className={`
                                rounded-sm object-cover shadow-lg bg-gray-900 shrink-0 transition-all
                                ${isExpanded ? 'hidden md:block h-12 w-12' : 'h-10 w-10 md:h-12 md:w-12'}
                            `} 
                        />
                    )}
                    <div className="min-w-0 flex-1">
                        <h4 className={`text-white font-bold text-sm truncate cursor-pointer ${isExpanded ? 'md:cursor-default text-center md:text-left text-lg md:text-sm' : ''}`}>
                            {currentTrack.title}
                        </h4>
                        <div className={`text-gray-500 text-xs font-mono flex gap-2 ${isExpanded ? 'justify-center md:justify-start mt-1 md:mt-0' : ''}`}>
                            {!isExpanded && (
                                <>
                                    <span>{formatTime(currentTime)}</span>
                                    <span className="hidden sm:inline">/ {formatTime(duration)}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Desktop Controls (Hidden on Mobile Collapsed, Visible on Desktop) */}
                <div className="hidden md:flex items-center justify-center gap-4 flex-none">
                    <button onClick={() => skip(-15)} aria-label="15 Sekunden zurück" className="text-gray-400 hover:text-white p-2 transition">
                        <SkipBack size={20} />
                    </button>
                    
                    <button 
                        onClick={() => togglePlay(!isPlaying)} 
                        aria-label={isPlaying ? 'Pausieren' : 'Abspielen'}
                        className="bg-accent text-black p-2 rounded-full hover:scale-105 transition shadow-[0_0_15px_rgba(115,176,240,0.3)]"
                    >
                        {isPlaying ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" className="ml-0.5" />}
                    </button>

                    <button onClick={() => skip(15)} aria-label="15 Sekunden vor" className="text-gray-400 hover:text-white p-2 transition">
                        <SkipForward size={20} />
                    </button>
                </div>

                {/* Actions / Mobile Controls */}
                <div className="flex items-center justify-end gap-2 md:gap-4 flex-none pl-2">
                    <button onClick={handleShare} aria-label="Episode teilen" title="Episode teilen" className="text-gray-400 hover:text-white transition p-2">
                        <Share2 size={20} />
                    </button>
                    
                    {/* Play Button Mobile (Collapsed only) */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); togglePlay(!isPlaying); }} 
                        aria-label={isPlaying ? 'Pausieren' : 'Abspielen'}
                        className={`md:hidden bg-accent text-black p-2 rounded-full hover:bg-white transition ${isExpanded ? 'hidden' : 'block'}`}
                    >
                        {isPlaying ? <Pause size={18} fill="black" /> : <Play size={18} fill="black" className="ml-0.5" />}
                    </button>

                    {/* Volume Desktop */}
                    <button onClick={() => setIsMuted(!isMuted)} aria-label={isMuted ? 'Ton einschalten' : 'Stummschalten'} className="text-gray-400 hover:text-white hidden md:block transition p-2">
                        {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                    </button>
                    
                    {/* Expand Toggle (Mobile Only) */}
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)} 
                        aria-label={isExpanded ? 'Player verkleinern' : 'Player erweitern'}
                        className="text-gray-400 hover:text-white md:hidden p-2 transition"
                    >
                        {isExpanded ? <ChevronDown size={24} /> : <ChevronUp size={24} />}
                    </button>

                    <div className="h-6 w-px bg-gray-800 hidden md:block"></div>

                    <button onClick={closePlayer} aria-label="Player schließen" className="text-gray-400 hover:text-red-400 transition p-2">
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* 2. EXPANDED CONTENT (Mobile Only Overlay Content) */}
            {isExpanded && (
                <div className="flex flex-col gap-6 w-full animate-in slide-in-from-bottom-4 duration-300 md:hidden">
                    
                    {/* Large Cover Art */}
                    <div className="w-full aspect-square max-w-[280px] mx-auto bg-gray-900 rounded-xl overflow-hidden shadow-2xl border border-gray-800">
                         {currentTrack.image && (
                            <img src={currentTrack.image} alt="Cover" className="w-full h-full object-cover" />
                        )}
                    </div>

                    {/* Scrubber */}
                    <div className="w-full px-2">
                         <div className="flex justify-between text-xs text-gray-400 font-mono mb-2">
                            <span>{formatTime(currentTime)}</span>
                            <span>{formatTime(duration)}</span>
                        </div>
                        <div className="relative w-full h-8 flex items-center group focus-within:ring-2 focus-within:ring-inset focus-within:ring-accent">
                            <div className="absolute w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-accent transition-all duration-100" 
                                    style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                                ></div>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max={duration || 100}
                                value={duration ? Math.min(currentTime, duration) : 0}
                                onChange={handleSeek}
                                disabled={!duration}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                aria-label="Wiedergabeposition"
                                aria-valuetext={`${formatTime(currentTime)} von ${formatTime(duration)}`}
                            />
                            {/* Thumb indicator */}
                            <div 
                                className="absolute h-4 w-4 bg-white rounded-full shadow-lg pointer-events-none"
                                style={{ left: `calc(${(currentTime / (duration || 1)) * 100}% - 8px)` }}
                            ></div>
                        </div>
                    </div>

                    {/* Main Controls */}
                    <div className="flex items-center justify-center gap-8">
                        <button onClick={() => skip(-15)} aria-label="15 Sekunden zurück" className="text-gray-400 hover:text-white p-4 rounded-full hover:bg-gray-900 transition">
                            <SkipBack size={28} />
                        </button>
                        
                        <button 
                            onClick={() => togglePlay(!isPlaying)} 
                            aria-label={isPlaying ? 'Pausieren' : 'Abspielen'}
                            className="bg-accent text-black p-6 rounded-full hover:scale-105 transition shadow-[0_0_30px_rgba(115,176,240,0.3)]"
                        >
                            {isPlaying ? <Pause size={32} fill="black" /> : <Play size={32} fill="black" className="ml-1" />}
                        </button>

                        <button onClick={() => skip(15)} aria-label="15 Sekunden vor" className="text-gray-400 hover:text-white p-4 rounded-full hover:bg-gray-900 transition">
                            <SkipForward size={28} />
                        </button>
                    </div>

                    {/* Volume & Extras */}
                    <div className="flex items-center justify-center gap-4 text-gray-500 pb-2">
                        <button onClick={() => setIsMuted(!isMuted)} aria-label={isMuted ? 'Ton einschalten' : 'Stummschalten'} className={`${isMuted ? 'text-red-400' : 'text-gray-400'}`}>
                            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                        </button>
                    </div>
                </div>
            )}
        </div>
        </div>
        {shareMessage && (
            <div role="status" className="fixed top-4 left-4 right-4 sm:left-auto sm:max-w-sm z-[60] rounded-xl border border-gray-700 bg-[#111417] px-4 py-3 text-sm text-white shadow-lg">
                {shareMessage}
            </div>
        )}
    </>
  );
};