export interface Episode {
  id: string;
  title: string;
  duration: string;
  thumbnail: string;
  description: string;
  videoUrl?: string;
}

export interface Season {
  id: string;
  number: number;
  episodes: Episode[];
}

export interface Series {
  id: string;
  title: string;
  description: string;
  tags: string[];
  rating: string;
  year: number;
  thumbnail: string; // 16:9 for cards
  poster: string; // Vertical for details
  heroImage: string; // High res for hero
  seasons: Season[];
  cast: string[];
  matchScore: number; // 0-100
  trending?: boolean;
}

export interface SearchResult {
  seriesId: string;
  reason: string;
}
