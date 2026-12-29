import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Episode, PodcastMetadata } from '../types';
import { EPISODES as INITIAL_EPISODES, PODCAST_META as INITIAL_META } from '../constants';

interface PodcastContextType {
  episodes: Episode[];
  meta: PodcastMetadata;
  addEpisode: (episode: Episode) => void;
  updateEpisode: (id: string, updatedEpisode: Episode) => void;
  deleteEpisode: (id: string) => void;
  updateMeta: (newMeta: PodcastMetadata) => void;
}

const PodcastContext = createContext<PodcastContextType | undefined>(undefined);

export const PodcastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [episodes, setEpisodes] = useState<Episode[]>(INITIAL_EPISODES);
  const [meta, setMeta] = useState<PodcastMetadata>(INITIAL_META);

  const addEpisode = (episode: Episode) => {
    setEpisodes(prev => [episode, ...prev]);
  };

  const updateEpisode = (id: string, updatedEpisode: Episode) => {
    setEpisodes(prev => prev.map(ep => ep.id === id ? updatedEpisode : ep));
  };

  const deleteEpisode = (id: string) => {
    setEpisodes(prev => prev.filter(ep => ep.id !== id));
  };

  const updateMeta = (newMeta: PodcastMetadata) => {
    setMeta(newMeta);
  };

  return (
    <PodcastContext.Provider value={{ episodes, meta, addEpisode, updateEpisode, deleteEpisode, updateMeta }}>
      {children}
    </PodcastContext.Provider>
  );
};

export const usePodcast = () => {
  const context = useContext(PodcastContext);
  if (context === undefined) {
    throw new Error('usePodcast must be used within a PodcastProvider');
  }
  return context;
};