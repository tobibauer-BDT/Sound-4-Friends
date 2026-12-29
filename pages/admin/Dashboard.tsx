import React from 'react';
import { usePodcast } from '../../contexts/PodcastContext';
import { Mic, Rss, Plus, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { episodes, meta } = usePodcast();
  const latestEpisode = episodes[0];

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
      <p className="text-gray-400 mb-8">Willkommen zurück! Hier ist der aktuelle Status deines Podcasts.</p>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-card border border-gray-800 p-6 rounded-xl">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-gray-400 text-sm font-medium">Episoden Gesamt</p>
              <h3 className="text-3xl font-bold text-white mt-1">{episodes.length}</h3>
            </div>
            <div className="p-3 bg-gray-900 rounded-lg text-accent">
              <Mic size={24} />
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Zuletzt aktualisiert: {new Date().toLocaleDateString('de-DE')}
          </div>
        </div>

        <div className="bg-card border border-gray-800 p-6 rounded-xl">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-gray-400 text-sm font-medium">RSS Feed Status</p>
              <h3 className="text-xl font-bold text-accent mt-2 flex items-center gap-2">
                 <span className="w-2 h-2 bg-accent rounded-full animate-pulse"></span>
                 Gültig
              </h3>
            </div>
            <div className="p-3 bg-gray-900 rounded-lg text-blue-400">
              <Rss size={24} />
            </div>
          </div>
          <div className="text-xs text-gray-500 truncate">
            {meta.siteUrl.replace(/\/$/, '')}/feed.rss
          </div>
        </div>

        <div className="bg-card border border-gray-800 p-6 rounded-xl">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-gray-400 text-sm font-medium">Speicherplatz (Dummy)</p>
              <h3 className="text-3xl font-bold text-white mt-1">24%</h3>
            </div>
            <div className="p-3 bg-gray-900 rounded-lg text-purple-400">
              <Activity size={24} />
            </div>
          </div>
          <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2">
            <div className="bg-purple-400 h-1.5 rounded-full" style={{ width: '24%' }}></div>
          </div>
        </div>
      </div>

      {/* Actions & Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-card border border-gray-800 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-gray-800 flex justify-between items-center">
            <h3 className="font-bold text-white">Letzte Episode</h3>
            <Link to="/admin/episodes" className="text-sm text-accent hover:underline">Alle anzeigen</Link>
          </div>
          {latestEpisode ? (
            <div className="p-6">
               <div className="flex items-center gap-4 mb-4">
                   <div className="w-16 h-16 bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                       <img src={latestEpisode.image} alt="Cover" className="w-full h-full object-cover" />
                   </div>
                   <div>
                       <h4 className="font-bold text-lg text-white line-clamp-1">{latestEpisode.title}</h4>
                       <p className="text-sm text-gray-400">{latestEpisode.publishDate ? `${new Date(latestEpisode.publishDate).toLocaleDateString('de-DE')} • ` : ''}{latestEpisode.duration}</p>
                   </div>
               </div>
               <div className="flex gap-2">
                   <Link to={`/admin/episodes/edit/${latestEpisode.id}`} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-2 rounded-lg text-sm font-medium transition text-center">
                       Bearbeiten
                   </Link>
                   <a href={`/#/episode/${latestEpisode.slug}`} target="_blank" rel="noreferrer" className="flex-1 border border-gray-700 hover:border-gray-500 text-gray-300 py-2 rounded-lg text-sm font-medium transition text-center">
                       Anhören
                   </a>
               </div>
            </div>
          ) : (
             <div className="p-6 text-center text-gray-500">Noch keine Episoden vorhanden.</div>
          )}
        </div>

        <div className="bg-gradient-to-br from-[#1a1a1a] to-card border border-gray-800 rounded-xl p-8 flex flex-col justify-center items-center text-center">
             <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                 <Mic className="text-accent" size={32} />
             </div>
             <h3 className="text-xl font-bold text-white mb-2">Neue Episode aufnehmen?</h3>
             <p className="text-gray-400 mb-6 max-w-xs">
                 Bereit für die nächste Folge Sound 4 Friends? Lade dein Audio hoch und veröffentliche es.
             </p>
             <Link to="/admin/episodes/new" className="bg-accent hover:bg-[#7ddba1] text-black font-bold py-3 px-8 rounded-full flex items-center gap-2 transition transform hover:scale-105">
                 <Plus size={20} />
                 Episode anlegen
             </Link>
        </div>
      </div>
    </div>
  );
};