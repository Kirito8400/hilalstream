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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-serif font-light text-white tracking-tight">
            Playlists <span className="text-[#E5A93D]">Archive</span>
          </h1>
          <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mt-2 font-bold">
            {playlists.length} Record{playlists.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          to="/admin/playlists/new"
          className="group flex items-center justify-center sm:justify-start gap-2 bg-[#E5A93D] text-black font-bold px-6 py-3 hover:bg-white transition-colors duration-300 rounded-full w-full sm:w-auto"
        >
          <PlusCircle size={18} />
          <span className="uppercase tracking-[0.1em] text-xs">
            New Playlist
          </span>
        </Link>
      </div>

      {playlists.length === 0 ? (
        <div className="border border-white/5 bg-[#020617] p-20 text-center flex flex-col items-center rounded-2xl">
          <ListVideo
            size={48}
            className="text-[#E5A93D] mb-6"
            strokeWidth={1}
          />
          <p className="text-white text-lg font-serif font-light mb-2">
            No Records Found
          </p>
          <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mb-8 font-bold">
            Create a curated collection of movies and episodes.
          </p>
          <Link
            to="/admin/playlists/new"
            className="group flex items-center gap-2 border border-white/20 text-white font-bold px-6 py-3 hover:border-[#E5A93D] hover:text-[#E5A93D] transition-colors duration-300 rounded-full"
          >
            <PlusCircle size={18} />
            <span className="uppercase tracking-[0.1em] text-xs">
              Initialize
            </span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              className="bg-[#020617] border border-white/5 rounded-2xl p-6 hover:border-[#E5A93D] hover:shadow-[0_0_15px_rgba(229,169,61,0.1)] transition-all duration-500 group relative overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between mb-6">
                  <div className="w-12 h-12 rounded-full bg-[#111] border border-white/10 group-hover:border-[#E5A93D]/30 flex items-center justify-center transition-colors">
                    <ListVideo
                      size={20}
                      className="text-[#E5A93D]"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/admin/playlists/${pl.id}`}
                      className="p-2 rounded-full hover:bg-white/10 text-neutral-400 hover:text-[#E5A93D] transition-colors"
                    >
                      <Pencil size={15} />
                    </Link>
                    <Form
                      method="post"
                      action={`/admin/playlists/${pl.id}/delete`}
                      onSubmit={(e) => {
                        if (!confirm(`Delete "${pl.name}"?`))
                          e.preventDefault();
                      }}
                    >
                      <button
                        type="submit"
                        className="p-2 rounded-full hover:bg-red-500/10 text-neutral-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </Form>
                  </div>
                </div>
                <h3 className="font-serif font-light text-xl text-white mb-2 group-hover:text-[#E5A93D] transition-colors">
                  {pl.name}
                </h3>
                {pl.description && (
                  <p className="text-xs text-neutral-400 mb-6 font-light leading-relaxed line-clamp-2">
                    {pl.description}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-neutral-500">
                  {pl._count.items} items
                </span>
                <Link
                  to={`/admin/playlists/${pl.id}`}
                  className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#E5A93D] hover:text-white transition-colors flex items-center gap-1"
                >
                  Manage items
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
