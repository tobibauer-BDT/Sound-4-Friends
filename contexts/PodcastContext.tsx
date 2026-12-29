import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Episode, PodcastMetadata, AudioFile } from '../types';
import { EPISODES as INITIAL_EPISODES, PODCAST_META as INITIAL_META } from '../utils/constants';

interface PodcastContextType {
  episodes: Episode[];
  meta: PodcastMetadata;
  currentTrack: Episode | null;
  isPlaying: boolean;
  audioLibrary: AudioFile[];
  addEpisode: (episode: Episode) => void;
  updateEpisode: (id: string, updatedEpisode: Episode) => void;
  deleteEpisode: (id: string) => void;
  updateMeta: (newMeta: PodcastMetadata) => void;
  playEpisode: (episode: Episode) => void;
  togglePlay: (playing: boolean) => void;
  closePlayer: () => void;
  addAudioFile: (file: AudioFile) => void;
  deleteAudioFile: (id: string) => void;
}

const PodcastContext = createContext<PodcastContextType | undefined>(undefined);

export const PodcastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [episodes, setEpisodes] = useState<Episode[]>(INITIAL_EPISODES);
  const [meta, setMeta] = useState<PodcastMetadata>(INITIAL_META);
  
  // Dummy Initial Audio Files
  const [audioLibrary, setAudioLibrary] = useState<AudioFile[]>([
      {
          id: 'audio-1',
          name: 'intro_sound4friends.mp3',
          path: 'upload/audio/intro_sound4friends.mp3',
          size: 1048576 * 2.5,
          duration: '01:15',
          uploadDate: new Date().toISOString(),
          url: ''
      }
  ]);

  // Global Player State
  const [currentTrack, setCurrentTrack] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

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

  const playEpisode = (episode: Episode) => {
    setCurrentTrack(episode);
    setIsPlaying(true);
  };

  const togglePlay = (playing: boolean) => {
    setIsPlaying(playing);
  };

  const closePlayer = () => {
    setIsPlaying(false);
    setCurrentTrack(null);
  }

  const addAudioFile = (file: AudioFile) => {
      setAudioLibrary(prev => [file, ...prev]);
  };

  const deleteAudioFile = (id: string) => {
      setAudioLibrary(prev => prev.filter(f => f.id !== id));
  };

  return (
    <PodcastContext.Provider value={{ 
      episodes, 
      meta, 
      currentTrack, 
      isPlaying,
      audioLibrary,
      addEpisode, 
      updateEpisode, 
      deleteEpisode, 
      updateMeta,
      playEpisode,
      togglePlay,
      closePlayer,
      addAudioFile,
      deleteAudioFile
    }}>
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