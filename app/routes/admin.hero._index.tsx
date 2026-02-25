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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-serif font-light text-white tracking-tight flex items-center gap-3">
            <Image className="text-[#E5A93D]" size={28} strokeWidth={1.5} />
            Hero <span className="text-[#E5A93D]">Slides</span>
          </h1>
          <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mt-2 font-bold">
            Manage the cinematic slideshow on the homepage
          </p>
        </div>
        <Link
          to="new"
          className="group flex items-center justify-center sm:justify-start gap-2 bg-[#E5A93D] text-black font-bold px-6 py-3 hover:bg-white transition-colors duration-300 rounded-full w-full sm:w-auto"
        >
          <PlusCircle size={18} />
          <span className="uppercase tracking-[0.1em] text-xs">New Slide</span>
        </Link>
      </div>

      <div className="bg-[#020617] border border-white/5 rounded-2xl overflow-hidden relative">
        {isUpdating && (
          <div className="absolute inset-0 bg-[#020617]/50 z-10 flex items-center justify-center backdrop-blur-sm">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E5A93D]"></div>
          </div>
        )}

        <div className="divide-y divide-white/5">
          {localSlides.length === 0 ? (
            <div className="p-20 text-center text-neutral-500 uppercase tracking-[0.2em] text-[10px] font-bold">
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
                  className={`p-6 flex flex-col sm:flex-row items-center gap-6 hover:bg-white/5 transition group ${
                    !slide.published && "opacity-60 grayscale"
                  }`}
                >
                  <div className="flex flex-col gap-1 items-center">
                    <button
                      onClick={() => moveUp(index)}
                      disabled={index === 0}
                      className="p-1 hover:bg-white/10 rounded text-neutral-500 hover:text-white disabled:opacity-20 transition"
                    >
                      ▲
                    </button>
                    <GripVertical
                      size={16}
                      className="text-neutral-500 cursor-grab"
                    />
                    <button
                      onClick={() => moveDown(index)}
                      disabled={index === localSlides.length - 1}
                      className="p-1 hover:bg-white/10 rounded text-neutral-500 hover:text-white disabled:opacity-20 transition"
                    >
                      ▼
                    </button>
                  </div>

                  <div className="w-48 h-28 bg-[#111] rounded-lg overflow-hidden flex-shrink-0 flex border border-white/10 group-hover:border-[#E5A93D]/30 transition-colors">
                    {displayImage ? (
                      <img
                        src={displayImage}
                        alt="Hero"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Image size={24} className="m-auto text-neutral-600" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-center text-center sm:text-left">
                    <div className="flex items-center gap-3 justify-center sm:justify-start">
                      <h3 className="text-lg font-serif font-light text-white truncate group-hover:text-[#E5A93D] transition-colors">
                        {displayTitle}
                      </h3>
                      {!slide.published && (
                        <span className="bg-neutral-800 text-neutral-400 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded">
                          Draft
                        </span>
                      )}
                    </div>

                    <div className="text-[10px] uppercase font-bold tracking-wider mt-2 flex gap-2 justify-center sm:justify-start">
                      {slide.seriesId && (
                        <span className="border border-white/20 text-neutral-500 px-2 py-1">
                          Series Link
                        </span>
                      )}
                      {slide.movieId && (
                        <span className="border border-white/20 text-neutral-500 px-2 py-1">
                          Movie Link
                        </span>
                      )}
                      {(slide.title || slide.description || slide.imageUrl) && (
                        <span className="border border-[#E5A93D]/30 text-[#E5A93D] px-2 py-1">
                          Overrides Active
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 w-full justify-center sm:w-auto mt-4 sm:mt-0 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 duration-300">
                    <Link
                      to={`${slide.id}/edit`}
                      className="p-2 text-neutral-400 hover:text-[#E5A93D] hover:bg-white/5 rounded-full transition-colors"
                      title="Edit Slide"
                    >
                      <Edit size={18} />
                    </Link>
                    <Link
                      to={`${slide.id}/delete`}
                      className="p-2 text-neutral-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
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
