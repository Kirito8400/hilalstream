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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Movies</h1>
          <p className="text-slate-400 text-sm mt-1">
            {movies.length} movie{movies.length !== 1 ? "s" : ""} in library
          </p>
        </div>
        <Link
          to="/admin/movies/new"
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
        >
          <PlusCircle size={16} />
          Add Movie
        </Link>
      </div>

      {/* Table */}
      {movies.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <Film size={48} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-medium">No movies yet</p>
          <p className="text-slate-500 text-sm mt-1">
            Add your first movie to get started.
          </p>
          <Link
            to="/admin/movies/new"
            className="inline-flex items-center gap-2 mt-4 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
          >
            <PlusCircle size={16} /> Add Movie
          </Link>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-800">
              <tr className="text-xs text-slate-500 uppercase">
                <th className="text-left px-6 py-3">Movie</th>
                <th className="text-left px-6 py-3 hidden md:table-cell">
                  Year
                </th>
                <th className="text-left px-6 py-3 hidden lg:table-cell">
                  Tags
                </th>
                <th className="text-left px-6 py-3 hidden sm:table-cell">
                  Status
                </th>
                <th className="text-right px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {movies.map((movie) => (
                <tr
                  key={movie.id}
                  className="hover:bg-slate-800/50 transition group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-8 rounded bg-slate-800 overflow-hidden flex-shrink-0">
                        {movie.thumbnailUrl ? (
                          <img
                            src={movie.thumbnailUrl}
                            alt={movie.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Film
                            size={16}
                            className="m-auto mt-1.5 text-slate-600"
                          />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-white">
                          {movie.title}
                        </div>
                        <div className="text-xs text-slate-500 hidden sm:block">
                          {movie.rating} · {movie.duration}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-400 hidden md:table-cell">
                    {movie.year}
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {movie.tags.slice(0, 3).map(({ tag }) => (
                        <span
                          key={tag.id}
                          className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-full"
                        >
                          {tag.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell">
                    <div className="flex items-center gap-2">
                      {movie.published ? (
                        <span className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
                          <Eye size={10} /> Published
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                          <EyeOff size={10} /> Draft
                        </span>
                      )}
                      {movie.trending && (
                        <span className="flex items-center gap-1 text-xs text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                          <TrendingUp size={10} /> Trending
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/movies/${movie.id}/edit`}
                        className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition"
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </Link>
                      <Form
                        method="post"
                        action={`/admin/movies/${movie.id}/delete`}
                        onSubmit={(e) => {
                          if (!confirm(`Delete "${movie.title}"?`))
                            e.preventDefault();
                        }}
                      >
                        <button
                          type="submit"
                          className="p-1.5 rounded hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition"
                          title="Delete"
                        >
                          <Trash2 size={15} />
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
