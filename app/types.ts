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

export interface SearchHit {
  id: string; // Either series.id or movie.id
  title: string;
  type: "movie" | "series";
  thumbnail: string;
  year: number;
  matchScore: number;
}

export interface Movie {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  poster: string;
  heroImage: string;
  videoUrl: string;
  rating: string;
  year: number;
  duration: string;
  matchScore: number;
  trending: boolean;
  tags: string[];
  cast: string[];
}

export type ContentType = "movie" | "series" | "episode";

export interface ContentItem {
  id: string;
  title: string;
  type: ContentType;
  thumbnail: string;
  poster: string;
  matchScore: number;
  rating: string;
  year?: number;
  tags: string[];
  seasonCount?: number;
  duration?: string;
  originalData: any; // Keep the raw Series, Movie, or Episode object
}
