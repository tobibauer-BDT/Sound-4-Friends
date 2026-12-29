import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { siApplepodcasts, siSoundcloud, siSpotify } from 'simple-icons';
import { usePodcast } from '../contexts/PodcastContext';
import { SEO } from '../components/SEO';
import { Episode } from '../types';
import { socialLinks } from '../utils/socialLinks';

const listeningPlatforms = [
  { label: 'Apple Podcasts', href: socialLinks.applePodcasts, icon: siApplepodcasts },
  { label: 'SoundCloud', href: socialLinks.soundcloud, icon: siSoundcloud },
  { label: 'Spotify', href: socialLinks.spotify, icon: siSpotify },
];

export const Home: React.FC = () => {
  const { episodes, playEpisode, currentTrack, isPlaying, togglePlay, meta } = usePodcast();
  const location = useLocation();
  const sortedEpisodes = episodes.every(episode => episode.publishDate)
    ? [...episodes].sort((a, b) => Date.parse(b.publishDate ?? '') - Date.parse(a.publishDate ?? ''))
    : episodes;
  const latestEpisode = sortedEpisodes[0];

  useEffect(() => {
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  const handlePlay = (episode: Episode) => {
    if (currentTrack?.id === episode.id) {
      togglePlay(!isPlaying);
    } else {
      playEpisode(episode);
    }
  };

  const baseUrl = meta.siteUrl.replace(/\/$/, '');
  const getAbsoluteUrl = (path: string) => {
    if (path.startsWith('http')) return path;
    return `${baseUrl}/${path.replace(/^\//, '')}`;
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "PodcastSeries",
    "name": meta.title,
    "description": meta.description,
    "url": meta.siteUrl,
    "author": { "@type": "Person", "name": meta.author },
    "image": getAbsoluteUrl(meta.imageUrl),
    "webFeed": `${baseUrl}/feed.rss`
  };

  const isEpisodePlaying = (episode: Episode) => currentTrack?.id === episode.id && isPlaying;

  return (
    <main>
      <SEO title={`${meta.title} | Der Podcast`} description={meta.description} jsonLd={jsonLd} />

      <section className="text-center mb-12 sm:mb-14">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sonic-surface border border-white/10 text-[10px] font-mono font-medium tracking-[0.2em] text-electric-blue uppercase mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-electric-blue animate-pulse" aria-hidden="true" />
          <span>Podcast, Feed Studio</span>
        </div>
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black italic uppercase tracking-tight leading-[0.92] mb-5">
          <span className="block text-white">{meta.title}</span>
          <span className="block text-electric-blue">Podcast</span>
        </h1>
        <p className="text-sm sm:text-base text-gray-400 leading-relaxed max-w-md mx-auto">
          LIVE MITSCHNITTE UND DJ SETS<br />von Freunden für Freunde<br />TECHNO - RAVE
        </p>
      </section>

      <section id="aktuelle-folge" aria-label="Aktuelle Folge" className="mb-24 scroll-mt-10">
        {latestEpisode ? (
          <div className="rounded-2xl bg-sonic-surface border border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-2xl">
            <div className="flex items-center gap-4 sm:gap-5 w-full sm:w-auto min-w-0">
              <img src={latestEpisode.image || meta.imageUrl} alt="" className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-white/10 shrink-0 bg-black" />
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-mono font-medium tracking-[0.16em] uppercase mb-1">
                  <span className="text-electric-blue">Aktuelle Folge</span>
                  {latestEpisode.episodeNumber != null && <><span className="text-gray-600">•</span><span className="text-gray-400">#{String(latestEpisode.episodeNumber).padStart(3, '0')}</span></>}
                </div>
                <h2 className="text-base sm:text-lg font-black italic uppercase tracking-tight text-white truncate">
                  <Link to={`/episode/${latestEpisode.slug}`} className="hover:text-electric-blue">{latestEpisode.title}</Link>
                </h2>
                <p className="text-xs text-gray-400 truncate mt-0.5">{latestEpisode.description}</p>
              </div>
            </div>
            <button type="button" onClick={() => handlePlay(latestEpisode)} className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 bg-electric-blue hover:bg-blue-500 active:scale-[0.98] text-white font-bold text-xs tracking-wider uppercase px-6 py-3.5 rounded-full transition-all duration-200 shadow-lg shadow-electric-blue/25">
              {isEpisodePlaying(latestEpisode) ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
              {isEpisodePlaying(latestEpisode) ? 'Pausieren' : 'Jetzt hören'}
            </button>
          </div>
        ) : (
          <p className="text-center text-gray-400">Noch keine Folgen verfügbar.</p>
        )}
      </section>

      <section id="alle-folgen" aria-label="Episoden Archiv" className="mb-24 scroll-mt-10">
        <div className="flex items-end justify-between border-b border-white/10 pb-4 mb-2">
          <div>
            <p className="text-[10px] font-mono font-medium tracking-[0.2em] text-electric-blue uppercase mb-1">Archiv</p>
            <h2 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-white">Alle Folgen</h2>
          </div>
          <span className="text-[11px] font-mono tracking-[0.14em] text-gray-500 uppercase pb-1">{episodes.length} {episodes.length === 1 ? 'Episode' : 'Episoden'}</span>
        </div>
        <div className="divide-y divide-white/10">
          {sortedEpisodes.map((episode) => (
            <article key={episode.id} className="group py-4 sm:py-5 flex items-center justify-between gap-4 hover:bg-white/[0.02] px-3 -mx-3 rounded-xl transition-colors">
              <div className="flex items-center gap-4 min-w-0">
                <img src={episode.image || meta.imageUrl} alt="" className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg object-cover border border-white/10 shrink-0 bg-black" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono tracking-[0.14em] uppercase mb-1">
                    {episode.episodeNumber != null && <><span className="text-electric-blue font-semibold">Folge {episode.episodeNumber}</span><span className="text-gray-600">•</span></>}
                    {episode.publishDate && <><span className="text-gray-500">{new Date(episode.publishDate).toLocaleDateString('de-DE')}</span><span className="text-gray-600">•</span></>}
                    <span className="text-gray-500">{episode.duration}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white truncate">
                    <Link to={`/episode/${episode.slug}`} className="hover:text-electric-blue">{episode.title}</Link>
                  </h3>
                  <p className="text-xs text-gray-400 truncate mt-0.5">{episode.description}</p>
                </div>
              </div>
              <button type="button" onClick={() => handlePlay(episode)} aria-label={`${episode.title} ${isEpisodePlaying(episode) ? 'pausieren' : 'abspielen'}`} className="shrink-0 w-10 h-10 rounded-full bg-sonic-surface border border-white/10 hover:bg-electric-blue hover:border-electric-blue text-white flex items-center justify-center transition-all duration-200">
                {isEpisodePlaying(episode) ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="ueber-uns" aria-label="Über uns" className="mb-24 scroll-mt-10">
        <div className="rounded-2xl bg-sonic-surface border border-white/10 p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">
          <img src={meta.imageUrl.startsWith('upload/') ? `/${meta.imageUrl}` : meta.imageUrl} alt="" className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-white/10 shrink-0 bg-black" />
          <div className="flex-1 text-center sm:text-left">
            <p className="text-[10px] font-mono font-medium tracking-[0.2em] text-electric-blue uppercase mb-1">Behind the Decks</p>
            <h2 className="text-xl sm:text-2xl font-black italic uppercase tracking-tight text-white mb-3">Über {meta.title}</h2>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-5">{meta.description}</p>
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-center sm:justify-start gap-6 text-xs">
              <div><span className="block text-[10px] font-mono tracking-[0.14em] text-electric-blue uppercase mb-0.5">Von</span><span className="font-semibold text-white">{meta.author}</span></div>
              <div><span className="block text-[10px] font-mono tracking-[0.14em] text-electric-blue uppercase mb-0.5">Kategorie</span><span className="font-semibold text-white">{meta.category}</span></div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Podcast auf Plattformen" className="mb-24">
        <div className="text-center mb-6">
          <p className="text-[10px] font-mono font-medium tracking-[0.2em] text-electric-blue uppercase mb-1">Jetzt hören</p>
          <h2 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-white">Auf deiner Plattform</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {listeningPlatforms.map(({ label, href, icon }) => (
            <a
              key={label}
              href={href}
              {...(href !== '#' && { target: '_blank', rel: 'noopener noreferrer' })}
              className="group flex items-center gap-4 rounded-xl bg-sonic-surface border border-white/10 p-4 hover:border-electric-blue hover:bg-white/[0.04] transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-8 h-8 shrink-0 fill-electric-blue" aria-hidden="true">
                <path d={icon.path} />
              </svg>
              <span className="text-sm font-bold text-white group-hover:text-electric-blue transition-colors">{label}</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
};
