import { json } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, Link, Form } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import { PlusCircle, Trash2, ListVideo, Pencil } from "lucide-react";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const playlists = await prisma.playlist.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } },
  });
  return json({ playlists });
}

export default function AdminPlaylistsIndex() {
  const { playlists } = useLoaderData<typeof loader>();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Playlists</h1>
          <p className="text-slate-400 text-sm mt-1">
            {playlists.length} playlist{playlists.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          to="/admin/playlists/new"
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
        >
          <PlusCircle size={16} />
          New Playlist
        </Link>
      </div>

      {playlists.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <ListVideo size={48} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-medium">No playlists yet</p>
          <p className="text-slate-500 text-sm mt-1">
            Create a curated collection of movies and episodes.
          </p>
          <Link
            to="/admin/playlists/new"
            className="inline-flex items-center gap-2 mt-4 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
          >
            <PlusCircle size={16} /> New Playlist
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                  <ListVideo size={18} className="text-purple-400" />
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/admin/playlists/${pl.id}`}
                    className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition"
                  >
                    <Pencil size={14} />
                  </Link>
                  <Form
                    method="post"
                    action={`/admin/playlists/${pl.id}/delete`}
                    onSubmit={(e) => {
                      if (!confirm(`Delete "${pl.name}"?`)) e.preventDefault();
                    }}
                  >
                    <button
                      type="submit"
                      className="p-1.5 rounded hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </Form>
                </div>
              </div>
              <h3 className="font-semibold text-white mb-1">{pl.name}</h3>
              {pl.description && (
                <p className="text-sm text-slate-500 mb-3 line-clamp-2">
                  {pl.description}
                </p>
              )}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {pl._count.items} items
                </span>
                <Link
                  to={`/admin/playlists/${pl.id}`}
                  className="text-xs text-amber-500 hover:text-amber-400 transition"
                >
                  Manage items →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
