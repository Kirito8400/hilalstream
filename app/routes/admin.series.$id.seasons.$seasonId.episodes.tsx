import { json, redirect } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, Form, Link } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import { ArrowLeft, PlusCircle, Trash2, Pencil } from "lucide-react";
import { useState } from "react";
import { processFormData, getUploadedFilePath } from "~/utils/upload.server";
import { FileInput } from "~/components/admin/FormFields";

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const seriesId = parseInt(params.id!, 10);
  const seasonId = parseInt(params.seasonId!, 10);

  const [series, season] = await Promise.all([
    prisma.series.findUnique({
      where: { id: seriesId },
      select: { id: true, title: true },
    }),
    prisma.season.findUnique({
      where: { id: seasonId },
      include: { episodes: { orderBy: { order: "asc" } } },
    }),
  ]);

  if (!series || !season) throw new Response("Not found", { status: 404 });
  return json({ series, season });
}

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const seriesId = parseInt(params.id!, 10);
  const seasonId = parseInt(params.seasonId!, 10);
  const formData = await processFormData(request);
  const intent = String(formData.get("intent"));

  if (intent === "addEpisode") {
    const existingCount = await prisma.episode.count({ where: { seasonId } });
    const thumbnailFile = getUploadedFilePath(formData, "thumbnailFile");
    const thumbnailUrl =
      thumbnailFile || String(formData.get("thumbnailUrl") ?? "");

    await prisma.episode.create({
      data: {
        seasonId,
        title: String(formData.get("title") ?? `Episode ${existingCount + 1}`),
        description: String(formData.get("description") ?? ""),
        thumbnailUrl: thumbnailUrl,
        videoUrl: String(formData.get("videoUrl") ?? ""),
        duration: String(formData.get("duration") ?? "45m"),
        order: existingCount,
      },
    });
  }

  if (intent === "deleteEpisode") {
    const episodeId = parseInt(String(formData.get("episodeId")), 10);
    await prisma.episode.delete({ where: { id: episodeId } });
  }

  if (intent === "editEpisode") {
    const episodeId = parseInt(String(formData.get("episodeId")), 10);
    const thumbnailFile = getUploadedFilePath(formData, "thumbnailFile");
    const thumbnailUrl =
      thumbnailFile || String(formData.get("thumbnailUrl") ?? "");

    await prisma.episode.update({
      where: { id: episodeId },
      data: {
        title: String(formData.get("title") ?? ""),
        description: String(formData.get("description") ?? ""),
        thumbnailUrl: thumbnailUrl,
        videoUrl: String(formData.get("videoUrl") ?? ""),
        duration: String(formData.get("duration") ?? "45m"),
      },
    });
  }

  return redirect(`/admin/series/${seriesId}/seasons/${seasonId}/episodes`);
}

export default function AdminSeasonEpisodes() {
  const { series, season } = useLoaderData<typeof loader>();
  const [addingNew, setAddingNew] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to={`/admin/series/${series.id}/seasons`}
          className="text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">
            Season {season.number} Episodes
          </h1>
          <p className="text-slate-400 text-sm mt-0.5">{series.title}</p>
        </div>
        <button
          onClick={() => setAddingNew(true)}
          className="ml-auto flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
        >
          <PlusCircle size={16} />
          Add Episode
        </button>
      </div>

      {/* Add Episode Form */}
      {addingNew && (
        <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-6">
          <h3 className="font-semibold text-white mb-4">New Episode</h3>
          <Form
            method="post"
            className="space-y-4"
            encType="multipart/form-data"
            onSubmit={() => setAddingNew(false)}
          >
            <input type="hidden" name="intent" value="addEpisode" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Title *
                </label>
                <input
                  name="title"
                  required
                  placeholder="Episode 1: The Beginning"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Duration
                </label>
                <input
                  name="duration"
                  defaultValue="45m"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Description
              </label>
              <textarea
                name="description"
                rows={2}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500 resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-3">
                <FileInput
                  label="Upload Thumbnail"
                  name="thumbnailFile"
                  accept="image/*"
                  hint="Optional. Overrides URL."
                />
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Or enter Thumbnail URL
                  </label>
                  <input
                    name="thumbnailUrl"
                    placeholder="https://..."
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Video URL
                </label>
                <input
                  name="videoUrl"
                  placeholder="https://mega.nz/..."
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setAddingNew(false)}
                className="text-sm text-slate-400 hover:text-white transition px-4 py-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-5 py-2 rounded-lg text-sm transition"
              >
                Save Episode
              </button>
            </div>
          </Form>
        </div>
      )}

      {/* Episodes list */}
      {season.episodes.length === 0 && !addingNew ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
          <p className="text-slate-400">
            No episodes yet. Add the first episode above.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {season.episodes.map((ep, idx) => (
            <div
              key={ep.id}
              className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden"
            >
              {editingId === ep.id ? (
                <div className="p-5">
                  <Form
                    method="post"
                    className="space-y-4"
                    encType="multipart/form-data"
                    onSubmit={() => setEditingId(null)}
                  >
                    <input type="hidden" name="intent" value="editEpisode" />
                    <input type="hidden" name="episodeId" value={ep.id} />
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Title *
                        </label>
                        <input
                          name="title"
                          defaultValue={ep.title}
                          required
                          className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Duration
                        </label>
                        <input
                          name="duration"
                          defaultValue={ep.duration}
                          className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">
                        Description
                      </label>
                      <textarea
                        name="description"
                        rows={2}
                        defaultValue={ep.description}
                        className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500 resize-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <FileInput
                          label="Upload Thumbnail"
                          name="thumbnailFile"
                          accept="image/*"
                          hint="Optional. Overrides URL."
                        />
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">
                            Or enter Thumbnail URL
                          </label>
                          <input
                            name="thumbnailUrl"
                            defaultValue={ep.thumbnailUrl}
                            className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Video URL
                        </label>
                        <input
                          name="videoUrl"
                          defaultValue={ep.videoUrl}
                          className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                    <div className="flex gap-3 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-sm text-slate-400 hover:text-white px-4 py-2"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-5 py-2 rounded-lg text-sm transition"
                      >
                        Save
                      </button>
                    </div>
                  </Form>
                </div>
              ) : (
                <div className="flex items-center gap-4 px-5 py-4">
                  <div className="text-slate-500 font-mono text-sm w-6">
                    {idx + 1}
                  </div>
                  {ep.thumbnailUrl && (
                    <div className="w-20 h-12 rounded overflow-hidden flex-shrink-0">
                      <img
                        src={ep.thumbnailUrl}
                        alt={ep.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium text-sm">
                      {ep.title}
                    </div>
                    <div className="text-xs text-slate-500">{ep.duration}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingId(ep.id)}
                      className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition"
                    >
                      <Pencil size={14} />
                    </button>
                    <Form
                      method="post"
                      onSubmit={(e) => {
                        if (!confirm("Delete this episode?"))
                          e.preventDefault();
                      }}
                    >
                      <input
                        type="hidden"
                        name="intent"
                        value="deleteEpisode"
                      />
                      <input type="hidden" name="episodeId" value={ep.id} />
                      <button
                        type="submit"
                        className="p-1.5 rounded hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </Form>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
