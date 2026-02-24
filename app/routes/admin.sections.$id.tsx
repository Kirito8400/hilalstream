import { json, redirect } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, Form, Link } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import {
  ArrowLeft,
  Trash2,
  Film,
  Tv,
  Save,
  PlusCircle,
  X,
  PlaySquare,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { useState } from "react";

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const id = parseInt(params.id!, 10);

  const [section, movies, allSeries] = await Promise.all([
    prisma.section.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: { order: "asc" },
          include: {
            movie: {
              select: { id: true, title: true, thumbnailUrl: true, year: true },
            },
            series: {
              select: { id: true, title: true, thumbnailUrl: true, year: true },
            },
            episode: {
              select: {
                id: true,
                title: true,
                thumbnailUrl: true,
                duration: true,
                season: {
                  select: { number: true, series: { select: { title: true } } },
                },
              },
            },
          },
        },
      },
    }),
    prisma.movie.findMany({
      select: { id: true, title: true, thumbnailUrl: true, year: true },
      orderBy: { title: "asc" },
    }),
    prisma.series.findMany({
      select: {
        id: true,
        title: true,
        thumbnailUrl: true,
        year: true,
        seasons: {
          select: {
            id: true,
            number: true,
            episodes: {
              select: {
                id: true,
                title: true,
                thumbnailUrl: true,
                duration: true,
              },
              orderBy: { order: "asc" },
            },
          },
          orderBy: { number: "asc" },
        },
      },
      orderBy: { title: "asc" },
    }),
  ]);

  if (!section) throw new Response("Section not found", { status: 404 });
  return json({ section, movies, allSeries });
}

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const id = parseInt(params.id!, 10);
  const formData = await request.formData();
  const intent = String(formData.get("intent"));

  if (intent === "updateMeta") {
    const title = String(formData.get("title") ?? "").trim();
    const isPortrait = formData.get("isPortrait") === "on";
    const published = formData.get("published") === "on";
    if (!title) return json({ error: "Title required." }, { status: 400 });
    await prisma.section.update({
      where: { id },
      data: { title, isPortrait, published },
    });
  }

  if (intent === "addMovie") {
    const movieId = parseInt(String(formData.get("movieId")), 10);
    const count = await prisma.sectionItem.count({
      where: { sectionId: id },
    });
    const exists = await prisma.sectionItem.findFirst({
      where: { sectionId: id, movieId },
    });
    if (!exists) {
      await prisma.sectionItem.create({
        data: { sectionId: id, movieId, order: count },
      });
    }
  }

  if (intent === "addSeries") {
    const seriesId = parseInt(String(formData.get("seriesId")), 10);
    const count = await prisma.sectionItem.count({
      where: { sectionId: id },
    });
    const exists = await prisma.sectionItem.findFirst({
      where: { sectionId: id, seriesId },
    });
    if (!exists) {
      await prisma.sectionItem.create({
        data: { sectionId: id, seriesId, order: count },
      });
    }
  }

  if (intent === "addEpisode") {
    const episodeId = parseInt(String(formData.get("episodeId")), 10);
    const count = await prisma.sectionItem.count({
      where: { sectionId: id },
    });
    const exists = await prisma.sectionItem.findFirst({
      where: { sectionId: id, episodeId },
    });
    if (!exists) {
      await prisma.sectionItem.create({
        data: { sectionId: id, episodeId, order: count },
      });
    }
  }

  if (intent === "removeItem") {
    const itemId = parseInt(String(formData.get("itemId")), 10);
    await prisma.sectionItem.delete({ where: { id: itemId } });
  }

  if (intent === "moveUp" || intent === "moveDown") {
    const itemId = parseInt(String(formData.get("itemId")), 10);
    const current = await prisma.sectionItem.findUnique({
      where: { id: itemId },
    });
    if (!current) return json({ error: "Item not found" }, { status: 404 });

    const targetOrder =
      intent === "moveUp" ? current.order - 1 : current.order + 1;
    const swapWith = await prisma.sectionItem.findFirst({
      where: { sectionId: id, order: targetOrder },
    });

    if (swapWith) {
      await prisma.$transaction([
        prisma.sectionItem.update({
          where: { id: swapWith.id },
          data: { order: current.order },
        }),
        prisma.sectionItem.update({
          where: { id: current.id },
          data: { order: swapWith.order },
        }),
      ]);
    }
  }

  return redirect(`/admin/sections/${id}`);
}

export default function AdminSectionDetail() {
  const { section, movies, allSeries } = useLoaderData<typeof loader>();
  const [addingType, setAddingType] = useState<
    "movie" | "series" | "episode" | null
  >(null);
  const [selectedSeriesForEp, setSelectedSeriesForEp] = useState<string>("");

  const selectedSeriesData = allSeries.find(
    (s) => s.id === parseInt(selectedSeriesForEp),
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/admin/sections"
          className="text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">{section.title}</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {section.items.length} items ·{" "}
            {section.isPortrait ? "Portrait Layout" : "Landscape Layout"}
          </p>
        </div>
      </div>

      {/* Meta edit */}
      <details className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <summary className="px-6 py-4 cursor-pointer text-sm font-medium text-slate-300 hover:text-white flex items-center gap-2">
          <Save size={14} /> Edit Section Settings
        </summary>
        <Form
          method="post"
          className="px-6 pb-5 space-y-4 border-t border-slate-800 pt-4"
        >
          <input type="hidden" name="intent" value="updateMeta" />
          <div>
            <label className="block text-xs text-slate-400 mb-1">Title *</label>
            <input
              name="title"
              defaultValue={section.title}
              required
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
          <div className="flex gap-6 mt-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isPortrait"
                name="isPortrait"
                defaultChecked={section.isPortrait}
                className="accent-amber-500"
              />
              <label htmlFor="isPortrait" className="text-sm text-slate-300">
                Portrait Layout
              </label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="published"
                name="published"
                defaultChecked={section.published}
                className="accent-amber-500"
              />
              <label htmlFor="published" className="text-sm text-slate-300">
                Published
              </label>
            </div>
          </div>
          <button
            type="submit"
            className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-lg text-sm transition mt-2"
          >
            Save Changes
          </button>
        </Form>
      </details>

      {/* Add items */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-white text-sm">
          Add Content to Section
        </h2>
        {addingType === null ? (
          <div className="flex gap-3">
            <button
              onClick={() => setAddingType("movie")}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-lg text-sm transition"
            >
              <Film size={15} /> Add Movie
            </button>
            <button
              onClick={() => setAddingType("series")}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-lg text-sm transition"
            >
              <Tv size={15} /> Add Series
            </button>
            <button
              onClick={() => setAddingType("episode")}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-lg text-sm transition"
            >
              <PlaySquare size={15} /> Add Episode
            </button>
          </div>
        ) : addingType === "movie" ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-amber-400 font-medium">
                Select a Movie
              </span>
              <button
                onClick={() => setAddingType(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {movies.map((m) => (
                <Form
                  key={m.id}
                  method="post"
                  onSubmit={() => setAddingType(null)}
                >
                  <input type="hidden" name="intent" value="addMovie" />
                  <input type="hidden" name="movieId" value={m.id} />
                  <button
                    type="submit"
                    className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-800 text-left transition group"
                  >
                    <div className="w-14 h-9 rounded bg-slate-800 overflow-hidden flex-shrink-0">
                      {m.thumbnailUrl ? (
                        <img
                          src={m.thumbnailUrl}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Film
                          size={14}
                          className="m-auto mt-2.5 text-slate-600"
                        />
                      )}
                    </div>
                    <div>
                      <div className="text-sm text-white font-medium group-hover:text-amber-400">
                        {m.title}
                      </div>
                      <div className="text-xs text-slate-500">{m.year}</div>
                    </div>
                    <PlusCircle
                      size={14}
                      className="ml-auto text-slate-500 group-hover:text-amber-400"
                    />
                  </button>
                </Form>
              ))}
            </div>
          </div>
        ) : addingType === "series" ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-amber-400 font-medium">
                Select a Series
              </span>
              <button
                onClick={() => setAddingType(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {allSeries.map((s) => (
                <Form
                  key={s.id}
                  method="post"
                  onSubmit={() => setAddingType(null)}
                >
                  <input type="hidden" name="intent" value="addSeries" />
                  <input type="hidden" name="seriesId" value={s.id} />
                  <button
                    type="submit"
                    className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-800 text-left transition group"
                  >
                    <div className="w-14 h-9 rounded bg-slate-800 overflow-hidden flex-shrink-0">
                      {s.thumbnailUrl ? (
                        <img
                          src={s.thumbnailUrl}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Tv
                          size={14}
                          className="m-auto mt-2.5 text-slate-600"
                        />
                      )}
                    </div>
                    <div>
                      <div className="text-sm text-white font-medium group-hover:text-amber-400">
                        {s.title}
                      </div>
                      <div className="text-xs text-slate-500">{s.year}</div>
                    </div>
                    <PlusCircle
                      size={14}
                      className="ml-auto text-slate-500 group-hover:text-amber-400"
                    />
                  </button>
                </Form>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-amber-400 font-medium">
                Select a Series &amp; Episode
              </span>
              <button
                onClick={() => {
                  setAddingType(null);
                  setSelectedSeriesForEp("");
                }}
                className="text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <select
              value={selectedSeriesForEp}
              onChange={(e) => setSelectedSeriesForEp(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
            >
              <option value="">Choose a series...</option>
              {allSeries.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
            {selectedSeriesData && (
              <div className="max-h-60 overflow-y-auto space-y-1">
                {selectedSeriesData.seasons.map((season) => (
                  <div key={season.id}>
                    <div className="text-xs text-slate-500 px-2 py-1.5 font-medium uppercase tracking-wide">
                      Season {season.number}
                    </div>
                    {season.episodes.map((ep) => (
                      <Form
                        key={ep.id}
                        method="post"
                        onSubmit={() => {
                          setAddingType(null);
                          setSelectedSeriesForEp("");
                        }}
                      >
                        <input type="hidden" name="intent" value="addEpisode" />
                        <input type="hidden" name="episodeId" value={ep.id} />
                        <button
                          type="submit"
                          className="w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-800 text-left transition group"
                        >
                          <div className="w-14 h-9 rounded bg-slate-800 overflow-hidden flex-shrink-0">
                            {ep.thumbnailUrl ? (
                              <img
                                src={ep.thumbnailUrl}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <PlaySquare
                                size={14}
                                className="m-auto mt-2.5 text-slate-600"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-white truncate group-hover:text-amber-400">
                              {ep.title}
                            </div>
                            <div className="text-xs text-slate-500">
                              {ep.duration}
                            </div>
                          </div>
                          <PlusCircle
                            size={14}
                            className="flex-shrink-0 text-slate-500 group-hover:text-amber-400"
                          />
                        </button>
                      </Form>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Section items */}
      <div className="space-y-2">
        <h2 className="font-semibold text-white">Section Items</h2>
        {section.items.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500 text-sm">
            No items yet. Add content above.
          </div>
        ) : (
          section.items.map((item, idx) => {
            const isMovie = !!item.movie;
            const isSeries = !!item.series;
            const label =
              item.movie?.title ??
              item.series?.title ??
              item.episode?.title ??
              "Unknown";
            const thumb =
              item.movie?.thumbnailUrl ??
              item.series?.thumbnailUrl ??
              item.episode?.thumbnailUrl ??
              "";
            const meta = item.movie
              ? `Movie · ${item.movie.year}`
              : item.series
              ? `Series · ${item.series.year}`
              : item.episode?.season
              ? `${item.episode.season.series.title} · S${item.episode.season.number}`
              : "Episode";

            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-3 px-4 py-3 hover:border-slate-700 transition"
              >
                <div className="flex flex-col gap-1 items-center justify-center -ml-2">
                  <Form method="post">
                    <input type="hidden" name="intent" value="moveUp" />
                    <input type="hidden" name="itemId" value={item.id} />
                    <button
                      type="submit"
                      disabled={idx === 0}
                      className="text-slate-500 hover:text-white disabled:opacity-30 disabled:hover:text-slate-500"
                    >
                      <ArrowUp size={14} />
                    </button>
                  </Form>
                  <Form method="post">
                    <input type="hidden" name="intent" value="moveDown" />
                    <input type="hidden" name="itemId" value={item.id} />
                    <button
                      type="submit"
                      disabled={idx === section.items.length - 1}
                      className="text-slate-500 hover:text-white disabled:opacity-30 disabled:hover:text-slate-500"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </Form>
                </div>
                <span className="text-slate-500 text-sm font-medium w-4 text-center">
                  {idx + 1}
                </span>
                <div className="w-14 h-9 rounded overflow-hidden flex-shrink-0 bg-slate-800">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={label}
                      className="w-full h-full object-cover"
                    />
                  ) : isMovie ? (
                    <Film size={14} className="m-auto mt-2.5 text-slate-600" />
                  ) : isSeries ? (
                    <Tv size={14} className="m-auto mt-2.5 text-slate-600" />
                  ) : (
                    <PlaySquare
                      size={14}
                      className="m-auto mt-2.5 text-slate-600"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">
                    {label}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    {isMovie ? (
                      <Film size={10} />
                    ) : isSeries ? (
                      <Tv size={10} />
                    ) : (
                      <PlaySquare size={10} />
                    )}{" "}
                    {meta}
                  </div>
                </div>
                <Form method="post">
                  <input type="hidden" name="intent" value="removeItem" />
                  <input type="hidden" name="itemId" value={item.id} />
                  <button
                    type="submit"
                    className="p-1.5 rounded hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition"
                    title="Remove"
                  >
                    <Trash2 size={14} />
                  </button>
                </Form>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
