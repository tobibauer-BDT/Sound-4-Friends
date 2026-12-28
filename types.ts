
export interface Episode {
  id: string;
  title: string;
  description: string;
  audioUrl: string;
  audioType?: 'audio/mpeg' | 'audio/mp4' | 'audio/aac';
  audioBytes?: number;
  imageUrl: string;
  feedImageUrl?: string;
  date: string;
  duration: string;
  // Apple Podcast Specifics & Stats
  season?: number;
  episodeNumber?: number;
  episodeType?: 'full' | 'trailer' | 'bonus';
  explicit?: boolean;
  author?: string;
  genre?: string;
  playCount?: number;
}

export interface Artist {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export enum UserRole {
  GUEST = 'GUEST',
  ADMIN = 'ADMIN'
}

export interface UploadFile {
  name: string;
  url: string;
  type: 'image' | 'audio';
  folder: string; // e.g. "/Uploads/Episode-image"
}

export interface SeoSettings {
  title: string;
  description: string;
  keywords: string;
  mainCoverUrl: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  siteUrl?: string;
  // iTunes / Apple Podcast Specifics
  itunesAuthor?: string;
  itunesCategory?: string;
  itunesExplicit?: boolean;
  itunesOwnerName?: string;
  itunesOwnerEmail?: string;
  language?: string;
}
