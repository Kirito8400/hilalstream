import { json, redirect } from "@remix-run/node";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { useLoaderData, Form, Link, useNavigation } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import { ArrowLeft, Save } from "lucide-react";
import { useState } from "react";

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const slideId = parseInt(params.id as string, 10);
  if (isNaN(slideId)) throw new Response("Not Found", { status: 404 });

  const slide = await prisma.heroSlide.findUnique({
    where: { id: slideId },
  });

  if (!slide) throw new Response("Slide not found", { status: 404 });

  const movies = await prisma.movie.findMany({
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });
  const series = await prisma.series.findMany({
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  return json({ slide, movies, series });
}

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const slideId = parseInt(params.id as string, 10);
  if (isNaN(slideId)) throw new Response("Not Found", { status: 404 });

  const formData = await request.formData();

  const type = formData.get("type") as string;
  const targetId = parseInt(formData.get("targetId") as string, 10);
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const imageUrl = formData.get("imageUrl") as string;
  const published = formData.get("published") === "on";

  if (isNaN(targetId)) {
    return json({ error: "Please select a Movie or Series." }, { status: 400 });
  }

  await prisma.heroSlide.update({
    where: { id: slideId },
    data: {
      title: title || null,
      description: description || null,
      imageUrl: imageUrl || null,
      published,
      movieId: type === "movie" ? targetId : null,
      seriesId: type === "series" ? targetId : null,
    },
  });

  return redirect("/admin/hero");
}

export default function EditHeroSlide() {
  const { slide, movies, series } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const [type, setType] = useState<"movie" | "series">(
    slide.movieId ? "movie" : "series",
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/admin/hero"
          className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Edit Hero Slide</h1>
          <p className="text-slate-400 mt-1">
            Update the targeted media or customized visual details.
          </p>
        </div>
      </div>

      <Form
        method="post"
        className="bg-slate-900 border border-slate-800 rounded-xl p-6 lg:p-8 space-y-8"
      >
        {/* Media Selection */}
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-white border-b border-slate-800 pb-2">
            1. Select Content
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                Content Type
              </label>
              <select
                name="type"
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500 transition"
              >
                <option value="series">Series</option>
                <option value="movie">Movie</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">
                Select {type === "series" ? "Series" : "Movie"} *
              </label>
              <select
                name="targetId"
                required
                defaultValue={
                  type === "movie"
                    ? slide.movieId || undefined
                    : slide.seriesId || undefined
                }
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500 transition"
              >
                <option value="">-- Choose --</option>
                {type === "series"
                  ? series.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))
                  : movies.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
              </select>
            </div>
          </div>
        </div>

        {/* Overrides */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h2 className="text-lg font-semibold text-white">
              2. Custom Overrides (Optional)
            </h2>
            <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">
              Leave blank to use default media info
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Display Title
            </label>
            <input
              type="text"
              name="title"
              defaultValue={slide.title || ""}
              placeholder="e.g. Watch the season finale exclusively on HilalStream"
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500 transition placeholder:text-slate-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Description / Tagline
            </label>
            <textarea
              name="description"
              rows={3}
              defaultValue={slide.description || ""}
              placeholder="A short punchy tagline to sell the feature..."
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500 transition placeholder:text-slate-600 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Hero Image URL (16:9 / 1920x1080)
            </label>
            <input
              type="url"
              name="imageUrl"
              defaultValue={slide.imageUrl || ""}
              placeholder="https://..."
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500 transition placeholder:text-slate-600"
            />
          </div>
        </div>

        {/* Publish */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input
                type="checkbox"
                name="published"
                defaultChecked={slide.published}
                className="peer sr-only"
              />
              <div className="w-10 h-6 bg-slate-700 rounded-full peer-checked:bg-amber-500 transition-colors"></div>
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
            </div>
            <span className="text-sm font-medium text-slate-300 group-hover:text-white transition">
              Publish slide everywhere
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-6 py-2.5 rounded-lg transition disabled:opacity-50"
          >
            <Save size={18} />
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </Form>
    </div>
  );
}
