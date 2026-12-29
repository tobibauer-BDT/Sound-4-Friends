import React from 'react';
import { usePodcast } from '../../contexts/PodcastContext';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Calendar, Clock } from 'lucide-react';

export const EpisodeList: React.FC = () => {
  const { episodes, deleteEpisode } = usePodcast();

  const handleDelete = (id: string) => {
    if (window.confirm('Möchtest du diese Episode wirklich unwiderruflich löschen?')) {
      deleteEpisode(id);
    }
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
           <h1 className="text-3xl font-bold text-white mb-1">Episoden</h1>
           <p className="text-gray-400">Verwalte alle Folgen von Sound 4 Friends.</p>
        </div>
        <Link 
            to="/admin/episodes/new" 
            className="bg-accent text-black font-bold py-2 px-4 rounded-lg flex items-center gap-2 hover:bg-[#7ddba1] transition"
        >
            <Plus size={18} /> Neue Episode
        </Link>
      </div>

      <div className="bg-card border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#151515] border-b border-gray-800 text-gray-400 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Titel</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Datum</th>
                <th className="p-4 font-medium">Dauer</th>
                <th className="p-4 font-medium text-right">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {episodes.map((ep) => (
                <tr key={ep.id} className="group hover:bg-[#1a1a1a] transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 bg-gray-800 rounded overflow-hidden flex-shrink-0">
                           {ep.image && <img src={ep.image} className="w-full h-full object-cover" alt="" />}
                       </div>
                       <div>
                           <div className="font-medium text-white group-hover:text-accent transition-colors">{ep.title}</div>
                           <div className="text-xs text-gray-500">{ep.season != null && `S${ep.season} `}E{ep.episodeNumber}</div>
                       </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/30 text-green-400 border border-green-900">
                      Veröffentlicht
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-400">
                     <div className="flex items-center gap-2">
                         <Calendar size={14} />
                         {ep.publishDate ? new Date(ep.publishDate).toLocaleDateString('de-DE') : 'Nicht angegeben'}
                     </div>
                  </td>
                  <td className="p-4 text-sm text-gray-400 font-mono">
                     <div className="flex items-center gap-2">
                         <Clock size={14} />
                         {ep.duration}
                     </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                        <Link 
                            to={`/admin/episodes/edit/${ep.id}`}
                            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition"
                            title="Bearbeiten"
                        >
                            <Edit2 size={18} />
                        </Link>
                        <button 
                            onClick={() => handleDelete(ep.id)}
                            className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition"
                            title="Löschen"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                  </td>
                </tr>
              ))}
              {episodes.length === 0 && (
                  <tr>
                      <td colSpan={5} className="p-8 text-center text-gray-500">
                          Keine Episoden gefunden. Erstelle die erste!
                      </td>
                  </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};