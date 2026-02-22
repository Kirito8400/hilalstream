import { redirect } from "@remix-run/node";
import type { ActionFunctionArgs } from "@remix-run/node";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";

export async function action({ request, params }: ActionFunctionArgs) {
  await requireAdminUser(request);
  const id = parseInt(params.id!, 10);
  await prisma.movie.delete({ where: { id } });
  return redirect("/admin/movies");
}

// No component — this route only has a POST action
