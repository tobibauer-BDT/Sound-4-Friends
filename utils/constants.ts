import type { Episode, PodcastMetadata } from '../types';

export const PODCAST_META: PodcastMetadata = {
  title: "Sound 4 Friends",
  description: "sound4friends ist die unabhängige Podcast-Plattform und das Underground-Techno-Kollektiv aus Nürnberg. Live-Mitschnitte, DJ-Sets und Rave-Sessions – von Freunden für Freunde.",
  author: "Sound 4 Friends Team",
  language: "de-DE",
  siteUrl: "https://sound4friends.de/",
  imageUrl: "https://sound4friends.de/upload/Podcast_Cover_Main.jpg",
  category: "Musik",
  explicit: false,
};

export const EPISODES: Episode[] = [
  {
    id: "sound4friends-029",
    title: "Sound4Friends Podcast #029",
    slug: "sound4friends-podcast-029",
    description: "Tobi Bauer – Geburtstag Stelli Privat.",
    publishDate: "2026-12-28T10:00:00Z",      
    content: "<p>Tobi Bauer – Geburtstag Stelli Privat.</p>",
    duration: "02:02:12",
    audioUrl: "https://s4f.bauer-dt.de/upload/audio/29_Tobi_Bauer_-_Geburtstag_Stelli_Privat.wav",
    audioSize: 2815318444,
    image: "https://s4f.bauer-dt.de/upload/episoden/sound_4_friends_29.jpg",
    episodeNumber: 29
  },
  {
    id: "sound4friends-028",
    title: "Sound4Friends Podcast #028",
    slug: "sound4friends-podcast-028",
    description: "Tobi vernünftig b2b FBN.",
    content: "<p>Tobi vernünftig b2b FBN.</p>",
    duration: "00:17:30",
    audioUrl: "https://s4f.bauer-dt.de/upload/audio/28_Tobi_vern%C3%BCnftig_b2b_FBN_der_ko_wenner_will.wav",
    publishDate: "2025-06-20T10:00:00Z",  
    audioSize: 201637888,
    image: "https://s4f.bauer-dt.de/upload/episoden/sound_4_friends_28.jpg",
    episodeNumber: 28
  },
  {
    id: "sound4friends-027",
    title: "Sound4Friends Podcast #027",
    slug: "sound4friends-podcast-027",
    description: "Tobi Bauer – Sound4Friends Session.",
    content: "<p>Tobi Bauer – Sound4Friends Session.</p>",
    publishDate: "2025-05-23T10:00:00Z",
    duration: "04:11:33",
    audioUrl: "https://s4f.bauer-dt.de/upload/audio/27_Tobi-Bauer_Sound_4_Friends_2025-05-23.mp3",
    audioSize: 377065064,
    image: "https://s4f.bauer-dt.de/upload/episoden/sound_4_friends_27.jpg",
    episodeNumber: 27
  },
  {
    id: "sound4friends-026",
    title: "Sound4Friends Podcast #026",
    slug: "sound4friends-podcast-026",
    description: "Tobi b2b FBN – Sound4Friends vom 09. Dezember 2023.",
    content: "<p>Tobi b2b FBN – Sound4Friends vom 09. Dezember 2023.</p>",
    publishDate: "2023-12-09T10:00:00Z",
    duration: "01:53:48",
    audioUrl: "https://s4f.bauer-dt.de/upload/audio/26_Tobi_b2b_FBN_Sound_4_Friends_09-12-2023.mp3",
    audioSize: 175430064,
    image: "https://s4f.bauer-dt.de/upload/episoden/sound_4_friends_26.jpg",
    episodeNumber: 26
  }
];
