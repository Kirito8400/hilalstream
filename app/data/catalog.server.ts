import { Series, Season, Episode, SearchResult } from "~/types";

// ── Episode & Season Generators ──────────────────────────────────────────────

const generateEpisodes = (
  seasonNum: number,
  count: number,
  imgSeed: number,
): Episode[] =>
  Array.from({ length: count }).map((_, i) => ({
    id: `s${seasonNum}-e${i + 1}`,
    title: `Episode ${i + 1}`,
    duration: `${40 + ((imgSeed + i) % 20)}m`,
    thumbnail: `https://picsum.photos/seed/${imgSeed + i}/400/225`,
    description:
      "The tension rises as alliances are tested and new enemies emerge from the shadows. A critical decision must be made that changes everything.",
  }));

const generateSeasons = (count: number, imgSeed: number): Season[] =>
  Array.from({ length: count }).map((_, i) => ({
    id: `season-${i + 1}`,
    number: i + 1,
    episodes: generateEpisodes(i + 1, 8, imgSeed + i * 10),
  }));

// ── Mock Catalog ──────────────────────────────────────────────────────────────

export const MOCK_CATALOG: Series[] = [
  {
    id: "1",
    title: "Empire of Sand",
    description:
      "In the vast deserts of the 13th century, a young warrior rises to unite the tribes against an impending invasion from the East.",
    tags: ["Historical", "Action", "Drama"],
    rating: "TV-14",
    year: 2023,
    thumbnail: "https://picsum.photos/seed/empire/600/340",
    poster: "https://picsum.photos/seed/empire-poster/300/450",
    heroImage: "https://picsum.photos/seed/empire-hero/1920/1080",
    seasons: generateSeasons(3, 100),
    cast: ["Ahmed Al-Fayed", "Sarah Miller", "John Doe"],
    matchScore: 98,
    trending: true,
  },
  {
    id: "2",
    title: "The Sultan's Choice",
    description:
      "Palace intrigue reaches a boiling point when the Sultan falls ill without a named heir. The factions within the harem plot for power.",
    tags: ["Drama", "History", "Romance"],
    rating: "TV-MA",
    year: 2022,
    thumbnail: "https://picsum.photos/seed/sultan/600/340",
    poster: "https://picsum.photos/seed/sultan-poster/300/450",
    heroImage: "https://picsum.photos/seed/sultan-hero/1920/1080",
    seasons: generateSeasons(2, 200),
    cast: ["Leyla Yilmaz", "Murat Kaya"],
    matchScore: 95,
    trending: true,
  },
  {
    id: "3",
    title: "Crimson Dagger",
    description:
      "An elite assassin order in ancient Anatolia faces a moral dilemma when their grandmaster betrays their creed.",
    tags: ["Action", "Thriller", "Mystery"],
    rating: "TV-MA",
    year: 2024,
    thumbnail: "https://picsum.photos/seed/dagger/600/340",
    poster: "https://picsum.photos/seed/dagger-poster/300/450",
    heroImage: "https://picsum.photos/seed/dagger-hero/1920/1080",
    seasons: generateSeasons(1, 300),
    cast: ["Kenan Imir", "Cansu Dere"],
    matchScore: 88,
    trending: false,
  },
  {
    id: "4",
    title: "The Silk Road",
    description:
      "Merchants, thieves, and spies cross paths on the legendary trade route, weaving a tapestry of greed and survival.",
    tags: ["Adventure", "History"],
    rating: "TV-PG",
    year: 2021,
    thumbnail: "https://picsum.photos/seed/silk/600/340",
    poster: "https://picsum.photos/seed/silk-poster/300/450",
    heroImage: "https://picsum.photos/seed/silk-hero/1920/1080",
    seasons: generateSeasons(4, 400),
    cast: ["Omar Sy", "Benedict Wong"],
    matchScore: 92,
    trending: true,
  },
  {
    id: "5",
    title: "Istanbul Nights",
    description:
      "A modern-day noir thriller set in the bustling streets of Istanbul, where a detective uncovers a conspiracy spanning centuries.",
    tags: ["Crime", "Thriller", "Modern"],
    rating: "TV-MA",
    year: 2023,
    thumbnail: "https://picsum.photos/seed/istanbul/600/340",
    poster: "https://picsum.photos/seed/istanbul-poster/300/450",
    heroImage: "https://picsum.photos/seed/istanbul-hero/1920/1080",
    seasons: generateSeasons(2, 500),
    cast: ["Kivanc Tatlitug", "Tuba Buyukustun"],
    matchScore: 85,
    trending: false,
  },
  {
    id: "6",
    title: "Voices of Andalusia",
    description:
      "A poetic retelling of the fall of Granada, focusing on the cultural and scientific achievements of the era.",
    tags: ["Documentary", "History"],
    rating: "TV-G",
    year: 2020,
    thumbnail: "https://picsum.photos/seed/andalusia/600/340",
    poster: "https://picsum.photos/seed/andalusia-poster/300/450",
    heroImage: "https://picsum.photos/seed/andalusia-hero/1920/1080",
    seasons: generateSeasons(1, 600),
    cast: ["Morgan Freeman (Narrator)"],
    matchScore: 90,
    trending: false,
  },
  {
    id: "7",
    title: "Desert Falcon",
    description:
      "A young bedouin discovers an ancient technology buried in the sands that could change the fate of his tribe.",
    tags: ["Sci-Fi", "Adventure"],
    rating: "TV-14",
    year: 2024,
    thumbnail: "https://picsum.photos/seed/falcon/600/340",
    poster: "https://picsum.photos/seed/falcon-poster/300/450",
    heroImage: "https://picsum.photos/seed/falcon-hero/1920/1080",
    seasons: generateSeasons(1, 700),
    cast: ["Rami Malek"],
    matchScore: 78,
    trending: true,
  },
  {
    id: "8",
    title: "The Last Caliphate",
    description:
      "A deep dive into the political maneuvers during the final years of the Ottoman Empire.",
    tags: ["History", "Politics", "Drama"],
    rating: "TV-14",
    year: 2019,
    thumbnail: "https://picsum.photos/seed/caliphate/600/340",
    poster: "https://picsum.photos/seed/caliphate-poster/300/450",
    heroImage: "https://picsum.photos/seed/caliphate-hero/1920/1080",
    seasons: generateSeasons(5, 800),
    cast: ["Halit Ergenc"],
    matchScore: 94,
    trending: false,
  },
];

// ── Server-side catalog functions ─────────────────────────────────────────────

export function getCatalog(): Series[] {
  return MOCK_CATALOG;
}

export function getSeriesById(id: string): Series | undefined {
  return MOCK_CATALOG.find((s) => s.id === id);
}

export function searchCatalog(query: string): SearchResult[] {
  const q = query.toLowerCase();
  return MOCK_CATALOG.filter(
    (s) =>
      s.title.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.tags.some((t) => t.toLowerCase().includes(q)) ||
      s.cast.some((c) => c.toLowerCase().includes(q)),
  )
    .slice(0, 5)
    .map((s) => ({
      seriesId: s.id,
      reason: `"${s.title}" matches your search for "${query}".`,
    }));
}

export function getSeriesTrivia(series: Series): string {
  const triviaPool = [
    `"${series.title}" is set across ${series.seasons.length * 3} unique locations, each meticulously researched for historical accuracy.`,
    `The cast of "${series.title}" trained for over 3 months in historical combat techniques before filming began.`,
    `"${series.title}" features over ${series.seasons.reduce((sum, s) => sum + s.episodes.length, 0)} episodes of carefully crafted storytelling.`,
    `The soundtrack of "${series.title}" incorporates authentic period instruments and folk melodies from the region.`,
    `Writers consulted more than a dozen historians to ensure the authenticity of "${series.title}".`,
  ];
  // Deterministic pick based on the id
  return (
    triviaPool[parseInt(series.id, 10) % triviaPool.length] ?? triviaPool[0]
  );
}
