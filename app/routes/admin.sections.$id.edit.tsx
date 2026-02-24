import { json, redirect } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, useActionData, Form, Link } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import { ArrowLeft, Save } from "lucide-react";

export async function loader({ request, params }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const id = Number(params.id);
  if (!id) throw new Response("Not Found", { status: 404 });

  const section = await prisma.section.findUnique({
    where: { id },
  });

  if (!section) throw new Response("Not Found", { status: 404 });

  return json({ section });
}

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const id = Number(params.id);
  if (!id) return json({ error: "Invalid ID" }, { status: 400 });

  const formData = await request.formData();

  const title = String(formData.get("title") ?? "").trim();
  const isPortrait = formData.get("isPortrait") === "on";
  const published = formData.get("published") === "on";

  if (!title) return json({ error: "Title is required." }, { status: 400 });

  await prisma.section.update({
    where: { id },
    data: { title, isPortrait, published },
  });

  return redirect(`/admin/sections`);
}

export default function AdminSectionsEdit() {
  const { section } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/admin/sections"
          className="text-slate-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-white">Edit Section</h1>
      </div>

      {actionData?.error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 px-4 py-3 rounded-lg text-sm">
          {actionData.error}
        </div>
      )}

      <Form method="post" className="space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Section Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              name="title"
              defaultValue={section.title}
              required
              autoFocus
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-amber-500 text-sm transition"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isPortrait"
              name="isPortrait"
              defaultChecked={section.isPortrait}
              className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-amber-500 focus:ring-offset-slate-900"
            />
            <label
              htmlFor="isPortrait"
              className="text-sm font-medium text-slate-300 cursor-pointer"
            >
              Use Portrait Cards (e.g. for posters instead of thumbnails)
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="published"
              name="published"
              defaultChecked={section.published}
              className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-amber-500 focus:ring-offset-slate-900"
            />
            <label
              htmlFor="published"
              className="text-sm font-medium text-slate-300 cursor-pointer"
            >
              Published (visible on homepage)
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link
            to="/admin/sections"
            className="px-4 py-2 text-sm text-slate-400 hover:text-white transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-2.5 rounded-lg text-sm transition"
          >
            <Save size={16} /> Save Changes
          </button>
        </div>
      </Form>
    </div>
  );
}
