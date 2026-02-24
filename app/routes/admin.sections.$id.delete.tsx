import { redirect } from "@remix-run/node";
import type { ActionFunctionArgs } from "@remix-run/node";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const id = Number(params.id);

  if (id) {
    await prisma.section.delete({
      where: { id },
    });
  }

  return redirect("/admin/sections");
}
