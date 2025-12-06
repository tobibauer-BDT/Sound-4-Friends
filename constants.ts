import { Episode, Artist, FaqItem } from './types';

// Images provided by user
export const IMAGES = {
  LOGO_WIDE: "https://files.oaiusercontent.com/file-5Jmj88n5d72q1b6XG2WqY2?se=2025-02-27T10%3A25%3A05Z&sp=r&sv=2024-08-04&sr=b&rscc=max-age%3D604800%2C%20immutable%2C%20private&rscd=attachment%3B%20filename%3D42e12869-7c25-46a2-b258-29be34d0b134.webp&sig=H76F1dY3fI4x18/6yV/289z7rY8z7HjFw0f%2B9z6/0zE%3D",
  LOGO_SQUARE: "https://files.oaiusercontent.com/file-757iK4b1z25h473n654o39?se=2025-02-27T10%3A25%3A05Z&sp=r&sv=2024-08-04&sr=b&rscc=max-age%3D604800%2C%20immutable%2C%20private&rscd=attachment%3B%20filename%3D45941865-c325-4526-9b58-522135d56488.webp&sig=8%2Bh268n/624%2B34825928751528657128657152865712865715%3D", // Using podcast cover as square logo
  ARTIST_1: "https://files.oaiusercontent.com/file-F61b945z863x582c741v59?se=2025-02-27T10%3A25%3A05Z&sp=r&sv=2024-08-04&sr=b&rscc=max-age%3D604800%2C%20immutable%2C%20private&rscd=attachment%3B%20filename%3D85236974-1425-7854-9632-147852369874.webp&sig=9%2Bh268n/624%2B34825928751528657128657152865712865715%3D",
  ARTIST_2: "https://files.oaiusercontent.com/file-25b741n852m963k159j357?se=2025-02-27T10%3A25%3A05Z&sp=r&sv=2024-08-04&sr=b&rscc=max-age%3D604800%2C%20immutable%2C%20private&rscd=attachment%3B%20filename%3D74125896-3698-1478-2589-369874125896.webp&sig=7%2Bh268n/624%2B34825928751528657128657152865712865715%3D",
  ARTISTS_BOTH: "https://files.oaiusercontent.com/file-E1J258k369m741n852b456?se=2025-02-27T10%3A25%3A05Z&sp=r&sv=2024-08-04&sr=b&rscc=max-age%3D604800%2C%20immutable%2C%20private&rscd=attachment%3B%20filename%3D96325874-1234-5678-9012-345678901234.webp&sig=5%2Bh268n/624%2B34825928751528657128657152865712865715%3D",
  HERO_1: "https://files.oaiusercontent.com/file-757iK4b1z25h473n654o39?se=2025-02-27T10%3A25%3A05Z&sp=r&sv=2024-08-04&sr=b&rscc=max-age%3D604800%2C%20immutable%2C%20private&rscd=attachment%3B%20filename%3D45941865-c325-4526-9b58-522135d56488.webp&sig=8%2Bh268n/624%2B34825928751528657128657152865712865715%3D", // Podcast #28
  HERO_2: "https://files.oaiusercontent.com/file-5Jmj88n5d72q1b6XG2WqY2?se=2025-02-27T10%3A25%3A05Z&sp=r&sv=2024-08-04&sr=b&rscc=max-age%3D604800%2C%20immutable%2C%20private&rscd=attachment%3B%20filename%3D42e12869-7c25-46a2-b258-29be34d0b134.webp&sig=H76F1dY3fI4x18/6yV/289z7rY8z7HjFw0f%2B9z6/0zE%3D",
};

export const INITIAL_EPISODES: Episode[] = [
  {
    id: "ep-028",
    title: "Sound4Friends Podcast #028",
    description: "Die neuste Ausgabe mit deep house beats und treibenden Bässen. Ein Muss für alle Clubgänger.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", // Demo audio
    imageUrl: IMAGES.HERO_1,
    date: "2023-10-15",
    duration: "58:20"
  },
  {
    id: "ep-027",
    title: "Sound4Friends Podcast #027",
    description: "Sommervibes pur. Wir holen den Strand direkt in eure Lautsprecher.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    imageUrl: IMAGES.LOGO_WIDE,
    date: "2023-09-01",
    duration: "62:10"
  },
  {
    id: "ep-026",
    title: "Sound4Friends Podcast #026",
    description: "Special Guest Mix: Deep Dive in die elektronische Musikszene.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    imageUrl: IMAGES.ARTISTS_BOTH,
    date: "2023-08-15",
    duration: "55:00"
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