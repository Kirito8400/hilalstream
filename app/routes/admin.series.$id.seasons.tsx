import { json, redirect } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, Form, Link } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import { ArrowLeft, PlusCircle, Trash2, ChevronRight, Tv } from "lucide-react";

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const id = parseInt(params.id!, 10);
  const series = await prisma.series.findUnique({
    where: { id },
    include: {
      seasons: {
        orderBy: { number: "asc" },
        include: { _count: { select: { episodes: true } } },
      },
    },
  });
  if (!series) throw new Response("Series not found", { status: 404 });
  return json({ series });
}

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const id = parseInt(params.id!, 10);
  const formData = await request.formData();
  const intent = String(formData.get("intent"));

  if (intent === "addSeason") {
    const existing = await prisma.season.findMany({ where: { seriesId: id } });
    const nextNumber = existing.length + 1;
    await prisma.season.create({
      data: { seriesId: id, number: nextNumber, title: `Season ${nextNumber}` },
    });
  }

  if (intent === "deleteSeason") {
    const seasonId = parseInt(String(formData.get("seasonId")), 10);
    await prisma.season.delete({ where: { id: seasonId } });
  }

  return redirect(`/admin/series/${id}/seasons`);
}

export default function AdminSeriesSeasons() {
  const { series } = useLoaderData<typeof loader>();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/admin/series"
          className="text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white">Seasons</h1>
          <p className="text-slate-400 text-sm mt-0.5">{series.title}</p>
        </div>
        <Link
          to={`/admin/series/${series.id}/edit`}
          className="text-sm text-slate-400 hover:text-white border border-slate-700 px-3 py-1.5 rounded-lg transition"
        >
          Edit Series
        </Link>
      </div>

      {/* Add Season */}
      <Form method="post">
        <input type="hidden" name="intent" value="addSeason" />
        <button
          type="submit"
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
        >
          <PlusCircle size={16} />
          Add Season {series.seasons.length + 1}
        </button>
      </Form>

      {/* Seasons list */}
      {series.seasons.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center">
          <Tv size={48} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400">
            No seasons yet. Add the first season above.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {series.seasons.map((season) => (
            <div
              key={season.id}
              className="bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-sm font-bold text-amber-400">
                S{season.number}
              </div>
              <div className="flex-1">
                <div className="text-white font-medium">
                  {season.title || `Season ${season.number}`}
                </div>
                <div className="text-xs text-slate-500">
                  {season._count.episodes} episodes
                </div>
              </div>

              <Link
                to={`/admin/series/${series.id}/seasons/${season.id}/episodes`}
                className="flex items-center gap-1 text-sm text-amber-500 hover:text-amber-400 transition"
              >
                Episodes <ChevronRight size={14} />
              </Link>

              <Form
                method="post"
                onSubmit={(e) => {
                  if (!confirm("Delete this season and all its episodes?"))
                    e.preventDefault();
                }}
              >
                <input type="hidden" name="intent" value="deleteSeason" />
                <input type="hidden" name="seasonId" value={season.id} />
                <button
                  type="submit"
                  className="p-1.5 rounded hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 transition"
                >
                  <Trash2 size={15} />
                </button>
              </Form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
