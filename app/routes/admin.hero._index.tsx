import { json } from "@remix-run/node";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import {
  useLoaderData,
  Link,
  useSubmit,
  useNavigation,
} from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import { Image, Edit, Trash2, PlusCircle, GripVertical } from "lucide-react";
import { useState } from "react";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const slides = await prisma.heroSlide.findMany({
    orderBy: { order: "asc" },
    include: { movie: true, series: true },
  });
  return json({ slides });
}

export async function action({ request }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "reorder") {
    const listJson = formData.get("list");
    if (typeof listJson === "string") {
      const list = JSON.parse(listJson);
      if (Array.isArray(list)) {
        await prisma.$transaction(
          list.map((item: any) =>
            prisma.heroSlide.update({
              where: { id: item.id },
              data: { order: item.order },
            }),
          ),
        );
      }
    }
  }

  return json({ ok: true });
}

export default function AdminHeroSlides() {
  const { slides } = useLoaderData<typeof loader>();
  const submit = useSubmit();
  const navigation = useNavigation();
  const isUpdating = navigation.state !== "idle";

  const [localSlides, setLocalSlides] = useState(slides);

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newList = [...localSlides];
    const temp = newList[index];
    newList[index] = newList[index - 1];
    newList[index - 1] = temp;

    const orderedList = newList.map((s, i) => ({ ...s, order: i }));
    setLocalSlides(orderedList);
    submit(
      { intent: "reorder", list: JSON.stringify(orderedList) },
      { method: "post" },
    );
  };

  const moveDown = (index: number) => {
    if (index === localSlides.length - 1) return;
    const newList = [...localSlides];
    const temp = newList[index];
    newList[index] = newList[index + 1];
    newList[index + 1] = temp;

    const orderedList = newList.map((s, i) => ({ ...s, order: i }));
    setLocalSlides(orderedList);
    submit(
      { intent: "reorder", list: JSON.stringify(orderedList) },
      { method: "post" },
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Image className="text-pink-500" />
            Hero Slides
          </h1>
          <p className="text-slate-400 mt-1">
            Manage the cinematic slideshow on the homepage
          </p>
        </div>
        <Link
          to="new"
          className="flex items-center gap-2 bg-pink-500 hover:bg-pink-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
        >
          <PlusCircle size={16} />
          New Slide
        </Link>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden relative">
        {isUpdating && (
          <div className="absolute inset-0 bg-slate-900/50 z-10 flex items-center justify-center backdrop-blur-sm">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
          </div>
        )}

        <div className="divide-y divide-slate-800">
          {localSlides.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No hero slides currently scheduled.
            </div>
          ) : (
            localSlides.map((slide, index) => {
              const displayTitle =
                slide.title || slide.series?.title || slide.movie?.title;
              const displayImage =
                slide.imageUrl ||
                slide.series?.heroImageUrl ||
                slide.movie?.heroImageUrl ||
                slide.series?.posterUrl;

              return (
                <div
                  key={slide.id}
                  className={`p-4 flex flex-col sm:flex-row items-center gap-4 hover:bg-slate-800/50 transition ${
                    !slide.published && "opacity-60 grayscale"
                  }`}
                >
                  <div className="flex flex-col gap-1 items-center">
                    <button
                      onClick={() => moveUp(index)}
                      disabled={index === 0}
                      className="p-1 hover:bg-slate-700 rounded text-slate-400 disabled:opacity-20"
                    >
                      ▲
                    </button>
                    <GripVertical
                      size={16}
                      className="text-slate-600 cursor-grab"
                    />
                    <button
                      onClick={() => moveDown(index)}
                      disabled={index === localSlides.length - 1}
                      className="p-1 hover:bg-slate-700 rounded text-slate-400 disabled:opacity-20"
                    >
                      ▼
                    </button>
                  </div>

                  <div className="w-48 h-28 bg-slate-800 rounded-lg overflow-hidden flex-shrink-0 flex shadow-sm border border-slate-700">
                    {displayImage ? (
                      <img
                        src={displayImage}
                        alt="Hero"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Image size={24} className="m-auto text-slate-600" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-center text-center sm:text-left">
                    <div className="flex items-center gap-2 justify-center sm:justify-start">
                      <h3 className="text-lg font-bold text-white truncate">
                        {displayTitle}
                      </h3>
                      {!slide.published && (
                        <span className="bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded font-medium">
                          Draft
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-500 mt-1 flex gap-2 justify-center sm:justify-start">
                      {slide.seriesId && (
                        <span className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">
                          Series Link
                        </span>
                      )}
                      {slide.movieId && (
                        <span className="bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded">
                          Movie Link
                        </span>
                      )}
                      {(slide.title || slide.description || slide.imageUrl) && (
                        <span className="bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded">
                          Overrides Active
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 w-full justify-center sm:w-auto mt-4 sm:mt-0">
                    <Link
                      to={`${slide.id}/edit`}
                      className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition"
                      title="Edit Slide"
                    >
                      <Edit size={18} />
                    </Link>
                    <Link
                      to={`${slide.id}/delete`}
                      className="p-2 text-red-500 hover:text-white hover:bg-red-500 rounded transition"
                      title="Remove Slide"
                    >
                      <Trash2 size={18} />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
