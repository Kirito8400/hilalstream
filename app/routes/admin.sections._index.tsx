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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-serif font-light text-white tracking-tight flex items-center gap-3">
            <LayoutTemplate
              className="text-[#E5A93D]"
              size={28}
              strokeWidth={1.5}
            />
            Homepage <span className="text-[#E5A93D]">Sections</span>
          </h1>
          <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mt-2 font-bold">
            Manage the content rows displayed on the main page.
          </p>
        </div>
        <Link
          to="/admin/sections/new"
          className="group flex items-center justify-center sm:justify-start gap-2 bg-[#E5A93D] text-black font-bold px-6 py-3 hover:bg-white transition-colors duration-300 rounded-full w-full sm:w-auto"
        >
          <PlusCircle size={18} />
          <span className="uppercase tracking-[0.1em] text-xs">
            New Section
          </span>
        </Link>
      </div>

      {sections.length === 0 ? (
        <div className="border border-white/5 bg-[#020617] p-20 text-center flex flex-col items-center rounded-2xl">
          <LayoutTemplate
            size={48}
            className="text-[#E5A93D] mb-6"
            strokeWidth={1}
          />
          <p className="text-white text-lg font-serif font-light mb-2">
            No Sections Found
          </p>
          <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em] mb-8 font-bold">
            Create rows to feature movies and series on the homepage.
          </p>
          <Link
            to="/admin/sections/new"
            className="group flex items-center gap-2 border border-white/20 text-white font-bold px-6 py-3 hover:border-[#E5A93D] hover:text-[#E5A93D] transition-colors duration-300 rounded-full"
          >
            <PlusCircle size={18} />
            <span className="uppercase tracking-[0.1em] text-xs">
              Initialize
            </span>
          </Link>
        </div>
      ) : (
        <div className="bg-[#020617] border border-white/5 rounded-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="border-b border-white/5">
              <tr>
                <th className="px-6 py-4 text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Order
                </th>
                <th className="px-6 py-4 text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Title
                </th>
                <th className="px-6 py-4 text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Layout
                </th>
                <th className="px-6 py-4 text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Items
                </th>
                <th className="px-6 py-4 text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em]">
                  Status
                </th>
                <th className="px-6 py-4 text-[10px] uppercase font-bold text-neutral-500 tracking-[0.2em] text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {sections.map((sec, index) => (
                <tr
                  key={sec.id}
                  className="hover:bg-white/5 transition-colors group"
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
                          className="p-1 text-neutral-500 hover:text-white hover:bg-white/10 rounded disabled:opacity-30 disabled:hover:text-neutral-500 disabled:hover:bg-transparent transition-colors"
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
                          className="p-1 text-neutral-500 hover:text-white hover:bg-white/10 rounded disabled:opacity-30 disabled:hover:text-neutral-500 disabled:hover:bg-transparent transition-colors"
                          title="Move Down"
                        >
                          <ArrowDown size={16} />
                        </button>
                      </Form>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-white group-hover:text-[#E5A93D] transition-colors">
                      {sec.title}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-neutral-500">
                      {sec.isPortrait ? "Portrait" : "Landscape"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-neutral-500">
                      {sec._count.items}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {sec.published ? (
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
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 duration-300">
                      <Link
                        to={`/admin/sections/${sec.id}`}
                        className="hidden md:inline-block text-[10px] text-neutral-400 hover:text-[#E5A93D] uppercase font-bold tracking-[0.2em] transition-colors border border-transparent hover:border-[#E5A93D]/30 px-3 py-1.5 rounded-full"
                      >
                        Manage Content
                      </Link>
                      <Link
                        to={`/admin/sections/${sec.id}/edit`}
                        className="text-[10px] text-neutral-400 hover:text-[#E5A93D] uppercase font-bold tracking-[0.2em] transition-colors border border-transparent hover:border-[#E5A93D]/30 px-3 py-1.5 rounded-full"
                      >
                        Edit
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
