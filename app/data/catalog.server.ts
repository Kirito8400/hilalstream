/**
 * catalog.server.ts — Phase 6
 *
 * This module now queries Prisma for live data and maps it to the
 * existing frontend `Series` / `SearchResult` types. If the database is
 * empty it falls back to the original mock constants so the site
 * continues to work while content is being entered via the admin panel.
 */

import { prisma } from "~/db.server";
import type { Series, Episode, Season, SearchResult } from "~/types";
import { MOCK_CATALOG } from "~/data/mock-catalog";

// ── Mapper: Prisma → frontend types ──────────────────────────────────────────

function mapEpisode(ep: {
  id: number;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  duration: string;
}): Episode {
  return {
    id: String(ep.id),
    title: ep.title,
    description: ep.description,
    thumbnail: ep.thumbnailUrl,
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

// ── Full include config reused across queries ─────────────────────────────────

const seriesInclude = {
  tags: { include: { tag: true } },
  cast: { include: { castMember: true } },
  seasons: {
    orderBy: { number: "asc" as const },
    include: {
      episodes: { orderBy: { order: "asc" as const } },
    },
  },
} as const;

// ── Public API ────────────────────────────────────────────────────────────────

export async function getCatalog(): Promise<Series[]> {
  const rows = await prisma.series.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    include: seriesInclude,
  });

  if (rows.length > 0) return rows.map(mapSeries);

  // Fallback to mock data while DB is empty
  return MOCK_CATALOG;
}

export async function getSeriesById(id: string): Promise<Series | null> {
  const numId = parseInt(id, 10);

  if (!isNaN(numId)) {
    const row = await prisma.series.findUnique({
      where: { id: numId },
      include: seriesInclude,
    });
    if (row) return mapSeries(row);
  }

  // Fallback: look up by string id in mock data
  return MOCK_CATALOG.find((s) => s.id === id) ?? null;
}

export async function searchCatalog(query: string): Promise<SearchResult[]> {
  const q = query.toLowerCase().trim();
  const catalog = await getCatalog();

  const scored = catalog
    .map((s) => {
      let score = 0;
      const text = [s.title, s.description, ...s.tags, ...s.cast]
        .join(" ")
        .toLowerCase();
      const words = q.split(/\s+/);

      for (const word of words) {
        if (s.title.toLowerCase().includes(word)) score += 10;
        if (s.description.toLowerCase().includes(word)) score += 5;
        if (s.tags.some((t) => t.toLowerCase().includes(word))) score += 8;
        if (s.cast.some((c) => c.toLowerCase().includes(word))) score += 6;
        if (text.includes(word)) score += 2;
      }
      return { series: s, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  return scored.map(({ series, score }) => ({
    seriesId: series.id,
    reason:
      score > 15
        ? `Perfect match — ${series.title} fits exactly what you're looking for`
        : `${series.title} (${series.year}) — ${series.tags
            .slice(0, 2)
            .join(", ")}`,
  }));
}

export function getSeriesTrivia(series: Series): string {
  const triviaMap: Record<string, string> = {
    default: [
      `Did you know? ${series.title} was filmed across multiple countries to capture its authentic feel.`,
      `${series.title} features a cast of over 200 actors across all seasons.`,
      `The production of ${series.title} took over 3 years to complete.`,
      `${series.title} has won multiple awards for its outstanding storytelling.`,
      `The costume department for ${series.title} created over 1,000 unique outfits.`,
    ][Math.abs(series.title.charCodeAt(0) + series.title.charCodeAt(1)) % 5],
  };
  return triviaMap[series.id] ?? triviaMap["default"];
}
