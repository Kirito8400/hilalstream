import { json } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { requireAdminUser } from "~/utils/session.server";
import { prisma } from "~/db.server";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdminUser(request);
  const url = new URL(request.url);
  const modulesParam = url.searchParams.get("modules");
  const modules = modulesParam ? modulesParam.split(",") : [];

  const exportData: any = {};

  if (modules.includes("tags")) {
    exportData.tags = await prisma.tag.findMany();
  }

  if (modules.includes("castMembers")) {
    exportData.castMembers = await prisma.castMember.findMany();
  }

  if (modules.includes("movies")) {
    exportData.movies = await prisma.movie.findMany({
      include: {
        tags: true,
        cast: true,
      },
    });
  }

  if (modules.includes("series")) {
    exportData.series = await prisma.series.findMany({
      include: {
        seasons: {
          include: {
            episodes: true,
          },
        },
        tags: true,
        cast: true,
      },
    });
  }

  if (modules.includes("playlists")) {
    exportData.playlists = await prisma.playlist.findMany({
      include: {
        items: true,
      },
    });
  }

  if (modules.includes("sections")) {
    exportData.sections = await prisma.section.findMany({
      include: {
        items: true,
      },
    });
  }

  if (modules.includes("heroSlides")) {
    exportData.heroSlides = await prisma.heroSlide.findMany();
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `hilalstream-export-${timestamp}.json`;

  return new Response(JSON.stringify(exportData, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
