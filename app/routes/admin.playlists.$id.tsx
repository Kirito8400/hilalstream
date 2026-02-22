import { json, redirect } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, Form, Link, useFetcher } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import {
  ArrowLeft,
  Trash2,
  Film,
  Tv,
  GripVertical,
  Save,
  PlusCircle,
  X,
} from "lucide-react";
import { useState } from "react";

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const id = parseInt(params.id!, 10);

  const [playlist, movies, allSeries] = await Promise.all([
    prisma.playlist.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: { order: "asc" },
          include: {
            movie: {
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

  if (!playlist) throw new Response("Playlist not found", { status: 404 });
  return json({ playlist, movies, allSeries });
}

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const id = parseInt(params.id!, 10);
  const formData = await request.formData();
  const intent = String(formData.get("intent"));

  if (intent === "updateMeta") {
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    if (!name) return json({ error: "Name required." }, { status: 400 });
    await prisma.playlist.update({
      where: { id },
      data: { name, description },
    });
  }

  if (intent === "addMovie") {
    const movieId = parseInt(String(formData.get("movieId")), 10);
    const count = await prisma.playlistItem.count({
      where: { playlistId: id },
    });
    // Avoid duplicates
    const exists = await prisma.playlistItem.findFirst({
      where: { playlistId: id, movieId },
    });
    if (!exists) {
      await prisma.playlistItem.create({
        data: { playlistId: id, movieId, order: count },
      });
    }
  }

  if (intent === "addEpisode") {
    const episodeId = parseInt(String(formData.get("episodeId")), 10);
    const count = await prisma.playlistItem.count({
      where: { playlistId: id },
    });
    const exists = await prisma.playlistItem.findFirst({
      where: { playlistId: id, episodeId },
    });
    if (!exists) {
      await prisma.playlistItem.create({
        data: { playlistId: id, episodeId, order: count },
      });
    }
  }

  if (intent === "removeItem") {
    const itemId = parseInt(String(formData.get("itemId")), 10);
    await prisma.playlistItem.delete({ where: { id: itemId } });
  }

  return redirect(`/admin/playlists/${id}`);
}

export default function AdminPlaylistDetail() {
  const { playlist, movies, allSeries } = useLoaderData<typeof loader>();
  const [addingType, setAddingType] = useState<"movie" | "episode" | null>(
    null,
  );
  const [selectedSeries, setSelectedSeries] = useState<string>("");

  const selectedSeriesData = allSeries.find(
    (s) => s.id === parseInt(selectedSeries),
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/admin/playlists"
          className="text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">{playlist.name}</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {playlist.items.length} items
          </p>
        </div>
      </div>

      {/* Meta edit */}
      <details className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <summary className="px-6 py-4 cursor-pointer text-sm font-medium text-slate-300 hover:text-white flex items-center gap-2">
          <Save size={14} /> Edit Name &amp; Description
        </summary>
        <Form
          method="post"
          className="px-6 pb-5 space-y-4 border-t border-slate-800 pt-4"
        >
          <input type="hidden" name="intent" value="updateMeta" />
          <div>
            <label className="block text-xs text-slate-400 mb-1">Name *</label>
            <input
              name="name"
              defaultValue={playlist.name}
              required
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Description
            </label>
            <textarea
              name="description"
              rows={2}
              defaultValue={playlist.description}
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>
          <button
            type="submit"
            className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-lg text-sm transition"
          >
            Save Changes
          </button>
        </Form>
      </details>

      {/* Add items */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-semibold text-white text-sm">Add Content</h2>
        {addingType === null ? (
          <div className="flex gap-3">
            <button
              onClick={() => setAddingType("movie")}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-lg text-sm transition"
            >
              <Film size={15} /> Add Movie
            </button>
            <button
              onClick={() => setAddingType("episode")}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-lg text-sm transition"
            >
              <Tv size={15} /> Add Episode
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
                          alt={m.title}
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
                      <div className="text-sm text-white font-medium group-hover:text-amber-400 transition">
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
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-amber-400 font-medium">
                Select a Series &amp; Episode
              </span>
              <button
                onClick={() => {
                  setAddingType(null);
                  setSelectedSeries("");
                }}
                className="text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>
            <select
              value={selectedSeries}
              onChange={(e) => setSelectedSeries(e.target.value)}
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
                          setSelectedSeries("");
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
                                alt={ep.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Tv
                                size={14}
                                className="m-auto mt-2.5 text-slate-600"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-white truncate group-hover:text-amber-400 transition">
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

      {/* Playlist items */}
      <div className="space-y-2">
        <h2 className="font-semibold text-white">Playlist Items</h2>
        {playlist.items.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-500 text-sm">
            No items yet. Add movies or episodes above.
          </div>
        ) : (
          playlist.items.map((item, idx) => {
            const isMovie = !!item.movie;
            const label = item.movie?.title ?? item.episode?.title ?? "Unknown";
            const thumb =
              item.movie?.thumbnailUrl ?? item.episode?.thumbnailUrl ?? "";
            const meta = item.movie
              ? `Movie · ${item.movie.year}`
              : item.episode?.season
              ? `${item.episode.season.series.title} · S${item.episode.season.number}`
              : "Episode";

            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-3 px-4 py-3 hover:border-slate-700 transition"
              >
                <GripVertical
                  size={16}
                  className="text-slate-600 flex-shrink-0 cursor-grab"
                />
                <span className="text-slate-500 text-sm w-5">{idx + 1}</span>
                <div className="w-14 h-9 rounded overflow-hidden flex-shrink-0 bg-slate-800">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={label}
                      className="w-full h-full object-cover"
                    />
                  ) : isMovie ? (
                    <Film size={14} className="m-auto mt-2.5 text-slate-600" />
                  ) : (
                    <Tv size={14} className="m-auto mt-2.5 text-slate-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-white truncate">
                    {label}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    {isMovie ? <Film size={10} /> : <Tv size={10} />} {meta}
                  </div>
                </div>
                <Form method="post">
                  <input type="hidden" name="intent" value="removeItem" />
                  <input type="hidden" name="itemId" value={item.id} />
                  <button
                    type="submit"
                    className="p-1.5 rounded hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition"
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
