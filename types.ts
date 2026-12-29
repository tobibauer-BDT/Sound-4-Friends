export interface Episode {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string; // Long description / Show notes
  publishDate?: string; // ISO Date, if known
  duration: string;
  audioUrl: string;
  audioSize?: number; // bytes, if known
  image?: string;
  season?: number;
  episodeNumber?: number;
  // SEO Fields
  seoTitle?: string;
  seoDescription?: string;
}

export interface PodcastMetadata {
  title: string;
  description: string;
  author: string;
  language: string;
  siteUrl: string;
  imageUrl: string;
  category: string;
  explicit: boolean;
}

export interface AudioFile {
  id: string;
  name: string;
  path: string; // upload/audio/filename.mp3
  size: number; // bytes
  duration: string; // MM:SS
  uploadDate: string;
  url: string; // blob url for preview or real url
}