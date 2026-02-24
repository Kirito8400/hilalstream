import { json, redirect } from "@remix-run/node";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";
import { useLoaderData, Form, Link, useNavigation } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import { ArrowLeft, Trash2 } from "lucide-react";

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const slideId = parseInt(params.id as string, 10);
  if (isNaN(slideId)) throw new Response("Not Found", { status: 404 });

  const slide = await prisma.heroSlide.findUnique({
    where: { id: slideId },
    include: { movie: true, series: true },
  });

  if (!slide) throw new Response("Slide not found", { status: 404 });

  return json({ slide });
}

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const slideId = parseInt(params.id as string, 10);
  if (isNaN(slideId)) throw new Response("Not Found", { status: 404 });

  await prisma.heroSlide.delete({ where: { id: slideId } });

  return redirect("/admin/hero");
}

export default function DeleteHeroSlide() {
  const { slide } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isDeleting = navigation.state === "submitting";

  const targetName = slide.title || slide.series?.title || slide.movie?.title;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/admin/hero"
          className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Delete Slide</h1>
          <p className="text-slate-400 mt-1">
            Remove this item from the homepage hero slider
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-red-900/50 rounded-xl p-6 lg:p-8 text-center space-y-6">
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trash2 size={32} className="text-red-500" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-2">
            Delete "{targetName}" Slide?
          </h2>
          <p className="text-slate-400 max-w-sm mx-auto">
            Are you sure you want to completely remove this slide from the
            homepage? The underlying Movie/Series will remain untouched.
          </p>
        </div>

        <div className="flex justify-center gap-4 pt-4 border-t border-slate-800">
          <Link
            to="/admin/hero"
            className="px-6 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition"
          >
            Cancel
          </Link>
          <Form method="post">
            <button
              type="submit"
              disabled={isDeleting}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg text-sm transition disabled:opacity-50 flex items-center gap-2"
            >
              {isDeleting ? "Deleting..." : "Yes, Delete Slide"}
            </button>
          </Form>
        </div>
      </div>
    </div>
  );
}
