import { json, redirect } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData, Link, Form } from "@remix-run/react";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";
import {
  PlusCircle,
  Trash2,
  LayoutTemplate,
  Pencil,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const sections = await prisma.section.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { items: true } } },
  });
  return json({ sections });
}

export async function action({ request }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const formData = await request.formData();
  const intent = formData.get("intent");
  const id = Number(formData.get("id"));

  if (!id) return json({ error: "No ID provided" }, { status: 400 });

  if (intent === "moveUp" || intent === "moveDown") {
    const current = await prisma.section.findUnique({ where: { id } });
    if (!current) return json({ error: "Section not found" }, { status: 404 });

    const targetOrder =
      intent === "moveUp" ? current.order - 1 : current.order + 1;
    const swapWith = await prisma.section.findFirst({
      where: { order: targetOrder },
    });

    if (swapWith) {
      await prisma.$transaction([
        prisma.section.update({
          where: { id: swapWith.id },
          data: { order: current.order },
        }),
        prisma.section.update({
          where: { id: current.id },
          data: { order: swapWith.order },
        }),
      ]);
    }
    return redirect("/admin/sections");
  }

  return json({ error: "Invalid intent" }, { status: 400 });
}

export default function AdminSectionsIndex() {
  const { sections } = useLoaderData<typeof loader>();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Homepage Sections</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage the content rows displayed on the main page.
          </p>
        </div>
        <Link
          to="/admin/sections/new"
          className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
        >
          <PlusCircle size={16} />
          New Section
        </Link>
      </div>

      {sections.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">
          <LayoutTemplate size={48} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-medium">No sections yet</p>
          <p className="text-slate-500 text-sm mt-1">
            Create rows to feature movies and series on the homepage.
          </p>
          <Link
            to="/admin/sections/new"
            className="inline-flex items-center gap-2 mt-4 bg-amber-500 hover:bg-amber-400 text-black font-semibold px-4 py-2 rounded-lg text-sm transition"
          >
            <PlusCircle size={16} /> New Section
          </Link>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-800/50 text-slate-400 text-sm">
              <tr>
                <th className="px-6 py-4 font-medium">Order</th>
                <th className="px-6 py-4 font-medium">Title</th>
                <th className="px-6 py-4 font-medium">Layout</th>
                <th className="px-6 py-4 font-medium">Items</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {sections.map((sec, index) => (
                <tr
                  key={sec.id}
                  className="hover:bg-slate-800/20 transition group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <Form method="post">
                        <input type="hidden" name="id" value={sec.id} />
                        <button
                          type="submit"
                          name="intent"
                          value="moveUp"
                          disabled={index === 0}
                          className="p-1 text-slate-500 hover:text-white disabled:opacity-30 disabled:hover:text-slate-500"
                          title="Move Up"
                        >
                          <ArrowUp size={16} />
                        </button>
                      </Form>
                      <Form method="post">
                        <input type="hidden" name="id" value={sec.id} />
                        <button
                          type="submit"
                          name="intent"
                          value="moveDown"
                          disabled={index === sections.length - 1}
                          className="p-1 text-slate-500 hover:text-white disabled:opacity-30 disabled:hover:text-slate-500"
                          title="Move Down"
                        >
                          <ArrowDown size={16} />
                        </button>
                      </Form>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-white">{sec.title}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-400">
                      {sec.isPortrait ? "Portrait" : "Landscape"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-400">
                      {sec._count.items}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {sec.published ? (
                      <span className="px-2 py-1 rounded bg-green-500/10 text-green-400 text-xs font-semibold">
                        Published
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded bg-slate-500/10 text-slate-400 text-xs font-semibold">
                        Hidden
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        to={`/admin/sections/${sec.id}/edit`}
                        className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-amber-400 transition"
                        title="Edit Settings"
                      >
                        <Pencil size={16} />
                      </Link>
                      <Link
                        to={`/admin/sections/${sec.id}`}
                        className="p-2 rounded hover:bg-slate-700 text-slate-400 hover:text-blue-400 transition flex items-center gap-1 text-xs"
                      >
                        Manage Content
                      </Link>
                      <Form
                        method="post"
                        action={`/admin/sections/${sec.id}/delete`}
                        onSubmit={(e) => {
                          if (!confirm(`Delete section "${sec.title}"?`))
                            e.preventDefault();
                        }}
                      >
                        <button
                          type="submit"
                          className="p-2 rounded hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition"
                          title="Delete"
                        >
                          <Trash2 size={16} />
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
