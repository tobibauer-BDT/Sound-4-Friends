import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePodcast } from '../contexts/PodcastContext';
import { ArrowLeft, Calendar, Share2, Download, Play, Pause } from 'lucide-react';
import { sanitizeHTML } from '../utils/security';
import { SEO } from '../components/SEO';

export const EpisodeDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { episodes, playEpisode, currentTrack, isPlaying, togglePlay, meta } = usePodcast();
  
  const episode = useMemo(() => 
    episodes.find(ep => ep.slug === slug), 
  [slug, episodes]);

  const safeContent = useMemo(() => episode ? sanitizeHTML(episode.content) : '', [episode]);
  
  if (!episode) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-3xl font-bold text-white mb-4">Episode nicht gefunden</h2>
        <Link to="/" className="text-accent hover:underline">Zurück zur Übersicht</Link>
      </div>
    );
  }

  const isCurrent = currentTrack?.id === episode.id;
  const showPause = isCurrent && isPlaying;

  const handleMainPlay = () => {
      if (isCurrent) {
          togglePlay(!isPlaying);
      } else {
          playEpisode(episode);
      }
  };

  // Convert MM:SS to ISO 8601 Duration (PTxMxS)
  const getIsoDuration = (durationStr: string) => {
      const parts = durationStr.split(':');
      if (parts.length === 2) return `PT${parts[0]}M${parts[1]}S`;
      if (parts.length === 3) return `PT${parts[0]}H${parts[1]}M${parts[2]}S`;
      return 'PT0M0S';
  };

  // Structured Data for Google (PodcastEpisode)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "PodcastEpisode",
    "name": episode.title,
    "description": episode.description,
    "datePublished": episode.publishDate,
    "timeRequired": getIsoDuration(episode.duration),
    "episodeNumber": episode.episodeNumber,
    "seasonNumber": episode.season,
    "associatedMedia": {
      "@type": "MediaObject",
      "contentUrl": episode.audioUrl
    },
    "partOfSeries": {
      "@type": "PodcastSeries",
      "name": meta.title,
      "url": meta.siteUrl
    }
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <SEO 
        title={episode.seoTitle || `${episode.title} | ${meta.title}`}
        description={episode.seoDescription || episode.description}
        image={episode.image}
        slug={episode.slug}
        type="article"
        jsonLd={jsonLd}
      />

      <Link to="/" className="inline-flex items-center text-sm text-gray-500 hover:text-white mb-8 transition-colors">
        <ArrowLeft size={16} className="mr-2" />
        Alle Episoden
      </Link>

      <article className="max-w-4xl mx-auto">
        <header className="mb-8 text-center">
            <div className="text-accent text-sm font-mono mb-4 uppercase tracking-widest">
                Episode {episode.episodeNumber}{episode.season != null && <> &bull; Staffel {episode.season}</>}
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
                {episode.title}
            </h1>
            <div className="flex items-center justify-center gap-6 text-gray-400 text-sm">
                {episode.publishDate && (
                  <span className="flex items-center gap-2">
                      <Calendar size={16} />
                      {new Date(episode.publishDate).toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                )}
                <span>{episode.duration} Min</span>
            </div>
        </header>

        {/* Hero / Player Trigger Section */}
        <section className="mb-12 bg-card border border-gray-800 rounded-xl p-8 flex flex-col items-center text-center shadow-2xl relative overflow-hidden">
            {/* Background Blur Effect */}
            <div className="absolute inset-0 opacity-10 bg-center bg-cover pointer-events-none blur-3xl" style={{ backgroundImage: `url(${episode.image})` }}></div>
            
            <div className="relative z-10">
                <div className="w-48 h-48 mx-auto mb-6 rounded-lg overflow-hidden shadow-2xl border border-gray-700">
                    <img src={episode.image} alt={episode.title} className="w-full h-full object-cover" />
                </div>
                
                <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
                    <button 
                        onClick={handleMainPlay}
                        className="bg-accent text-black font-bold py-4 px-10 rounded-full flex items-center gap-3 hover:scale-105 transition transform shadow-[0_0_20px_rgba(115,176,240,0.3)]"
                    >
                        {showPause ? <Pause size={24} fill="black" /> : <Play size={24} fill="black" />}
                        {showPause ? 'Pausieren' : 'Episode abspielen'}
                    </button>
                </div>

                <div className="flex justify-center gap-4">
                    <button className="flex items-center gap-2 text-xs md:text-sm text-gray-400 hover:text-white transition px-4 py-2 rounded-full border border-gray-800 hover:border-gray-600 bg-black/50">
                        <Share2 size={14} /> Teilen
                    </button>
                    <a href={episode.audioUrl} download className="flex items-center gap-2 text-xs md:text-sm text-gray-400 hover:text-white transition px-4 py-2 rounded-full border border-gray-800 hover:border-gray-600 bg-black/50">
                        <Download size={14} /> Audio herunterladen
                    </a>
                </div>
            </div>
        </section>

        <section className="prose prose-invert prose-lg max-w-none mx-auto text-gray-300">
            <div className="border-l-2 border-accent pl-6 italic text-xl text-white mb-8">
                {episode.description}
            </div>
            <div dangerouslySetInnerHTML={{ __html: safeContent }} />
        </section>
      </article>
    </main>
  );
};