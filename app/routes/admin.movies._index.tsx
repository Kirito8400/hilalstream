import { json } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, Link, Form } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import {
  PlusCircle,
  Pencil,
  Trash2,
  Film,
  TrendingUp,
  Eye,
  EyeOff,
} from "lucide-react";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const movies = await prisma.movie.findMany({
    orderBy: { createdAt: "desc" },
    include: { tags: { include: { tag: true } } },
  });
  return json({ movies });
}

export default function AdminMoviesList() {
  const { movies } = useLoaderData<typeof loader>();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-serif font-light text-white tracking-tight">
            Movies <span className="text-[#E5A93D]">Archive</span>
          </h1>
          <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mt-2 font-bold">
            {movies.length} Record{movies.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          to="/admin/movies/new"
          className="group flex items-center justify-center sm:justify-start gap-2 bg-[#E5A93D] text-black font-bold px-6 py-3 hover:bg-white transition-colors duration-300 rounded-full w-full sm:w-auto"
        >
          <PlusCircle size={18} />
          <span className="uppercase tracking-[0.1em] text-xs">New Movie</span>
        </Link>
      </div>

      {/* Table */}
      {movies.length === 0 ? (
        <div className="border border-white/5 bg-[#020617] p-20 text-center flex flex-col items-center rounded-2xl">
          <Film size={48} className="text-[#E5A93D] mb-6" strokeWidth={1} />
          <p className="text-white text-lg font-serif font-light mb-2">
            No Records Found
          </p>
          <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mb-8 font-bold">
            Initiate the database by adding a new entry
          </p>
          <Link
            to="/admin/movies/new"
            className="group flex items-center gap-2 border border-white/20 text-white font-bold px-6 py-3 hover:border-[#E5A93D] hover:text-[#E5A93D] transition-colors duration-300 rounded-full"
          >
            <PlusCircle size={18} />
            <span className="uppercase tracking-[0.1em] text-xs">
              Initialize
            </span>
          </Link>
        </div>
      ) : (
        <div className="border border-white/5 bg-[#020617] overflow-x-auto rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-6 py-4 text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Title Sequence
                </th>
                <th className="px-6 py-4 hidden md:table-cell text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Year
                </th>
                <th className="px-6 py-4 hidden lg:table-cell text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Identifiers
                </th>
                <th className="px-6 py-4 hidden sm:table-cell text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {movies.map((movie) => (
                <tr
                  key={movie.id}
                  className="group hover:bg-white/5 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-10 bg-[#111] overflow-hidden flex-shrink-0 border border-white/10 group-hover:border-white/30 transition-colors">
                        {movie.thumbnailUrl ? (
                          <img
                            src={movie.thumbnailUrl}
                            alt={movie.title}
                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Film size={14} className="text-neutral-600" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate group-hover:text-[#E5A93D] transition-colors">
                          {movie.title}
                        </div>
                        <div className="text-[10px] text-neutral-500 uppercase tracking-widest mt-1 hidden sm:block">
                          {movie.rating} // {movie.duration}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-neutral-400 hidden md:table-cell font-mono">
                    {movie.year}
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-2">
                      {movie.tags.slice(0, 3).map(({ tag }) => (
                        <span
                          key={tag.id}
                          className="border border-white/20 text-neutral-400 text-[10px] uppercase tracking-wider px-2 py-1"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <div className="flex items-center gap-3">
                      {movie.published ? (
                        <span className="flex items-center gap-1.5 text-[10px] text-white uppercase tracking-wider font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />{" "}
                          Live
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-[10px] text-neutral-500 uppercase tracking-wider font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-neutral-600" />{" "}
                          Draft
                        </span>
                      )}
                      {movie.trending && (
                        <span className="flex items-center gap-1.5 text-[10px] text-[#E5A93D] uppercase tracking-wider font-bold border border-[#E5A93D]/30 px-2 py-1 rounded-full">
                          <TrendingUp size={10} /> Hot
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 duration-300">
                      <Link
                        to={`/admin/movies/${movie.id}/edit`}
                        className="text-[10px] text-neutral-400 hover:text-[#E5A93D] uppercase font-bold tracking-[0.2em] transition-colors border border-transparent hover:border-[#E5A93D]/30 px-3 py-1.5 rounded-full"
                      >
                        Edit
                      </Link>
                      <Form
                        method="post"
                        action={`/admin/movies/${movie.id}/delete`}
                        onSubmit={(e) => {
                          if (!confirm(`Delete "${movie.title}" permanently?`))
                            e.preventDefault();
                        }}
                      >
                        <button
                          type="submit"
                          className="text-[10px] text-neutral-500 hover:text-red-500 uppercase font-bold tracking-[0.2em] transition-colors border border-transparent hover:border-red-500/30 px-3 py-1.5 rounded-full"
                        >
                          Delete
                        </button>
                      </Form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
