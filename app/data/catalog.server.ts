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
        if (item.title.toLowerCase().includes(word)) score += 10;
        else if (item.description.toLowerCase().includes(word)) score += 5;

        if (item.tags.some((t: any) => t.tag.name.toLowerCase().includes(word)))
          score += 8;
        if (
          item.cast.some((c: any) =>
            c.castMember.name.toLowerCase().includes(word),
          )
        )
          score += 6;
      }

      if (score > 0) {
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
