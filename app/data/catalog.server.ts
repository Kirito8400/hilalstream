/**
 * catalog.server.ts — fully Prisma-backed (Phase 6, no mock fallback)
 *
 * All content is sourced exclusively from the SQLite database.
 * Run `npx tsx prisma/seed.ts` to populate the database.
 */

import { prisma } from "~/db.server";
import type { Series, Episode, Season, SearchHit, Movie } from "~/types";

export interface HeroSlide {
  id: string;
  order: number;
  title: string;
  description: string;
  imageUrl: string;
  published: boolean;
  movieId?: string;
  seriesId?: string;
  movie?: Movie;
  series?: Series;
}

// ── Prisma → Frontend type mappers ────────────────────────────────────────────

function mapMovie(m: {
  id: number;
  title: string;
  description: string;
  thumbnailUrl: string;
  posterUrl: string;
  heroImageUrl: string;
  videoUrl: string;
  rating: string;
  year: number;
  duration: string;
  matchScore: number;
  trending: boolean;
  tags: { tag: { name: string } }[];
  cast: { castMember: { name: string } }[];
}): Movie {
  return {
    id: String(m.id),
    title: m.title,
    description: m.description,
    thumbnail: m.thumbnailUrl,
    poster: m.posterUrl,
    heroImage: m.heroImageUrl,
    videoUrl: m.videoUrl,
    rating: m.rating,
    year: m.year,
    duration: m.duration,
    matchScore: m.matchScore,
    trending: m.trending,
    tags: m.tags.map((t) => t.tag.name),
    cast: m.cast.map((c) => c.castMember.name),
  };
}

function mapEpisode(ep: {
  id: number;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string | null;
  duration: string;
}): Episode {
  return {
    id: String(ep.id),
    title: ep.title,
    description: ep.description,
    thumbnail: ep.thumbnailUrl,
    videoUrl: ep.videoUrl ?? undefined,
    duration: ep.duration,
  };
}

function mapSeason(s: {
  id: number;
  number: number;
  episodes: Parameters<typeof mapEpisode>[0][];
}): Season {
  return {
    id: String(s.id),
    number: s.number,
    episodes: s.episodes.map(mapEpisode),
  };
}

function mapSeries(s: {
  id: number;
  title: string;
  description: string;
  thumbnailUrl: string;
  posterUrl: string;
  heroImageUrl: string;
  rating: string;
  year: number;
  matchScore: number;
  trending: boolean;
  tags: { tag: { name: string } }[];
  cast: { castMember: { name: string } }[];
  seasons: Parameters<typeof mapSeason>[0][];
}): Series {
  return {
    id: String(s.id),
    title: s.title,
    description: s.description,
    thumbnail: s.thumbnailUrl,
    poster: s.posterUrl,
    heroImage: s.heroImageUrl,
    rating: s.rating,
    year: s.year,
    matchScore: s.matchScore,
    trending: s.trending,
    tags: s.tags.map((t) => t.tag.name),
    cast: s.cast.map((c) => c.castMember.name),
    seasons: s.seasons.map(mapSeason),
  };
}

// ── Prisma include shape (reused across all queries) ──────────────────────────

const seriesInclude = {
  tags: { include: { tag: true } },
  cast: { include: { castMember: true } },
  seasons: {
    orderBy: { number: "asc" as const },
    include: { episodes: { orderBy: { order: "asc" as const } } },
  },
} as const;

// ── Public API ────────────────────────────────────────────────────────────────

export async function getCatalog(): Promise<Series[]> {
  const rows = await prisma.series.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    include: seriesInclude,
  });
  return rows.map(mapSeries);
}

export async function getSeriesById(id: string): Promise<Series | null> {
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return null;

  const row = await prisma.series.findUnique({
    where: { id: numId },
    include: seriesInclude,
  });
  return row ? mapSeries(row) : null;
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const slides = await prisma.heroSlide.findMany({
    where: { published: true },
    orderBy: { order: "asc" },
    include: {
      movie: {
        include: {
          tags: { include: { tag: true } },
          cast: { include: { castMember: true } },
        },
      },
      series: {
        include: seriesInclude,
      },
    },
  });

  return slides.map((s) => ({
    id: String(s.id),
    order: s.order,
    title: s.title || s.series?.title || s.movie?.title || "",
    description:
      s.description || s.series?.description || s.movie?.description || "",
    imageUrl:
      s.imageUrl ||
      s.series?.heroImageUrl ||
      s.movie?.heroImageUrl ||
      s.series?.posterUrl ||
      "",
    published: s.published,
    movieId: s.movieId ? String(s.movieId) : undefined,
    seriesId: s.seriesId ? String(s.seriesId) : undefined,
    movie: s.movie ? mapMovie(s.movie) : undefined,
    series: s.series ? mapSeries(s.series) : undefined,
  }));
}

export async function getMovieById(id: string): Promise<Movie | null> {
  const numId = parseInt(id, 10);
  if (isNaN(numId)) return null;

  const row = await prisma.movie.findUnique({
    where: { id: numId },
    include: {
      tags: { include: { tag: true } },
      cast: { include: { castMember: true } },
    },
  });
  return row ? mapMovie(row) : null;
}

export async function getFeaturedContent(): Promise<SearchHit[]> {
  const [movies, series] = await Promise.all([
    prisma.movie.findMany({
      where: { trending: true, published: true },
      take: 4,
      orderBy: { matchScore: "desc" },
    }),
    prisma.series.findMany({
      where: { trending: true, published: true },
      take: 4,
      orderBy: { matchScore: "desc" },
    }),
  ]);

  const hits: SearchHit[] = [
    ...movies.map((m) => ({
      id: String(m.id),
      title: m.title,
      type: "movie" as const,
      thumbnail: m.thumbnailUrl,
      year: m.year,
      matchScore: m.matchScore,
    })),
    ...series.map((s) => ({
      id: String(s.id),
      title: s.title,
      type: "series" as const,
      thumbnail: s.thumbnailUrl,
      year: s.year,
      matchScore: s.matchScore,
    })),
  ];

  return hits.sort((a, b) => b.matchScore - a.matchScore).slice(0, 8);
}

function levenshteinDistance(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0),
  );

  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost,
      );
    }
  }

  return matrix[a.length][b.length];
}

function getMatchScore(queryWord: string, targetText: string): number {
  const query = queryWord.toLowerCase();
  const target = targetText.toLowerCase();

  if (!target) return 0;

  if (target === query) return 15; // Exact full match

  const targetWords = target.split(/\s+/);
  if (targetWords.includes(query)) return 10; // Exact word match

  if (target.includes(query)) {
    if (query.length > 2 && target.startsWith(query)) return 8; // Prefix match
    return 5; // Substring match
  }

  let bestFuzzyScore = 0;
  for (const tWord of targetWords) {
    if (Math.abs(tWord.length - query.length) > 2) continue;

    const distance = levenshteinDistance(query, tWord);

    if (distance === 1 && query.length >= 3) {
      bestFuzzyScore = Math.max(bestFuzzyScore, 4);
    } else if (distance === 2 && query.length >= 5) {
      bestFuzzyScore = Math.max(bestFuzzyScore, 2);
    }
  }

  return bestFuzzyScore;
}

export async function searchCatalog(query: string): Promise<SearchHit[]> {
  const q = query.toLowerCase().trim();
  if (!q) return [];

  const [movies, series] = await Promise.all([
    prisma.movie.findMany({
      where: { published: true },
      include: {
        tags: { include: { tag: true } },
        cast: { include: { castMember: true } },
      },
    }),
    prisma.series.findMany({
      where: { published: true },
      include: {
        tags: { include: { tag: true } },
        cast: { include: { castMember: true } },
      },
    }),
  ]);

  const hits: { hit: SearchHit; score: number }[] = [];

  const processItems = (items: any[], type: "movie" | "series") => {
    for (const item of items) {
      let score = 0;
      const words = q.split(/\s+/);

      for (const word of words) {
        // Title scoring
        const titleScore = getMatchScore(word, item.title);
        if (titleScore > 0) {
          score += titleScore * 2; // Title matches are highly weighted
        } else {
          // Only check description if title didn't match, to avoid double counting
          const descScore = getMatchScore(word, item.description || "");
          score += descScore * 0.5;
        }

        // Tags scoring
        let maxTagScore = 0;
        for (const t of item.tags) {
          maxTagScore = Math.max(maxTagScore, getMatchScore(word, t.tag.name));
        }
        score += maxTagScore * 1.5;

        // Cast scoring
        let maxCastScore = 0;
        for (const c of item.cast) {
          maxCastScore = Math.max(
            maxCastScore,
            getMatchScore(word, c.castMember.name),
          );
        }
        score += maxCastScore * 1.2;
      }

      if (score > 2) {
        // Require a minimum threshold to filter out weak fuzzy matches
        hits.push({
          hit: {
            id: String(item.id),
            title: item.title,
            type,
            thumbnail: item.thumbnailUrl,
            year: item.year,
            matchScore: item.matchScore,
          },
          score,
        });
      }
    }
  };

  processItems(movies, "movie");
  processItems(series, "series");

  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((h) => h.hit);
}

export function getSeriesTrivia(series: Series): string {
  const options = [
    `Did you know? ${series.title} was filmed across multiple countries to capture its authentic feel.`,
    `${series.title} features a cast of over 200 actors across all seasons.`,
    `The production of ${series.title} took over 3 years to complete.`,
    `${series.title} has won multiple awards for its outstanding storytelling.`,
    `The costume department for ${series.title} created over 1,000 unique outfits.`,
  ];
  return options[
    (series.title.charCodeAt(0) + series.title.charCodeAt(1)) % options.length
  ];
}
