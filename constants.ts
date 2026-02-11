
import { Episode, Artist, FaqItem } from './types';

// Images provided by user and local SVGs
export const IMAGES = {
  LOGO_WIDE: "Uploads/images/Sound4Friends_Logo_hell.svg",
  LOGO_SQUARE: "Uploads/images/Sound4Friends_Logo_dunkel.svg", 
  ARTIST_1: "https://images.unsplash.com/photo-1571266028243-3716f02d2d2e?auto=format&fit=crop&q=80&w=800",
  ARTIST_2: "https://images.unsplash.com/photo-1598387181032-a3103a2db5b3?auto=format&fit=crop&q=80&w=800",
  ARTISTS_BOTH: "https://images.unsplash.com/photo-1514525253344-99a4299965a2?auto=format&fit=crop&q=80&w=1200",
  HERO_1: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=1200",
  HERO_2: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=1200",
};

export const INITIAL_EPISODES: Episode[] = [
  {
    id: "ep-028",
    title: "Sound4Friends Podcast #028",
    description: "Die neuste Ausgabe mit deep house beats und treibenden Bässen. Ein Muss für alle Clubgänger.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    imageUrl: IMAGES.HERO_1,
    date: "2023-10-15",
    duration: "58:20",
    playCount: 4521,
    season: 2023,
    episodeNumber: 28,
    episodeType: 'full',
    explicit: false,
    author: "Sound4Friends Crew"
  },
  {
    id: "ep-027",
    title: "Sound4Friends Podcast #027",
    description: "Sommervibes pur. Wir holen den Strand direkt in eure Lautsprecher.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    imageUrl: IMAGES.HERO_2,
    date: "2023-09-01",
    duration: "62:10",
    playCount: 3210,
    season: 2023,
    episodeNumber: 27,
    episodeType: 'full',
    explicit: false,
    author: "DJ Alex"
  },
  {
    id: "ep-026",
    title: "Sound4Friends Podcast #026",
    description: "Special Guest Mix: Deep Dive in die elektronische Musikszene.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
    imageUrl: "https://s4f.bauer-dt.de//upload/images/sound_4_friends_main.jpg",
    date: "2023-08-15",
    duration: "55:00",
    playCount: 2845,
    season: 2023,
    episodeNumber: 26,
    episodeType: 'bonus',
    explicit: false,
    author: "Sound4Friends feat. Guest"
  }
];

export const ARTISTS: Artist[] = [
  {
    id: "1",
    name: "DJ Alex",
    role: "Resident DJ & Producer",
    bio: "Seit 10 Jahren an den Decks, bringt Alex den melodischen Sound in die Crew.",
    image: IMAGES.ARTIST_1
  },
  {
    id: "2",
    name: "DJ Mark",
    role: "Techno Mastermind",
    bio: "Mark sorgt für die härteren Beats und treibenden Rhythmen, die niemanden stillstehen lassen.",
    image: IMAGES.ARTIST_2
  }
];

export const FAQS: FaqItem[] = [
  {
    question: "Wie oft erscheint eine neue Folge?",
    answer: "Wir veröffentlichen jeden zweiten Sonntag im Monat eine neue Folge."
  },
  {
    question: "Wo kann ich den Podcast abonnieren?",
    answer: "Sound4Friends findest du auf Apple Podcasts, Spotify, Amazon Music und direkt hier im RSS-Feed."
  },
  {
    question: "Kann ich euch für Events buchen?",
    answer: "Ja! Nutze einfach das Kontaktformular für Booking-Anfragen."
  }
];