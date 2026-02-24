import { json } from "@remix-run/node";
import type { ActionFunctionArgs } from "@remix-run/node";
import { getUserId } from "~/utils/auth.server";
import { prisma } from "~/db.server";

export async function action({ request }: ActionFunctionArgs) {
  const userIdStr = await getUserId(request);
  if (!userIdStr) {
    return json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = parseInt(userIdStr, 10);
  const formData = await request.formData();

  const actionType = String(formData.get("actionType")); // "like", "watchlist", "history"
  const contentType = String(formData.get("contentType")); // "movie", "series", "episode"
  const contentId = parseInt(String(formData.get("contentId")), 10);

  if (isNaN(contentId) || !actionType || !contentType) {
    return json({ error: "Invalid parameters" }, { status: 400 });
  }

  const dataKey =
    contentType === "movie"
      ? "movieId"
      : contentType === "series"
      ? "seriesId"
      : "episodeId";

  let result = null;

  try {
    if (actionType === "like") {
      // Toggle logic
      const existing = await prisma.like.findFirst({
        where: { userId, [dataKey]: contentId },
      });
      if (existing) {
        await prisma.like.delete({ where: { id: existing.id } });
        result = { action: "unliked" };
      } else {
        await prisma.like.create({ data: { userId, [dataKey]: contentId } });
        result = { action: "liked" };
      }
    } else if (actionType === "watchlist") {
      // Toggle logic
      const existing = await prisma.watchlistItem.findFirst({
        where: { userId, [dataKey]: contentId },
      });
      if (existing) {
        await prisma.watchlistItem.delete({ where: { id: existing.id } });
        result = { action: "removed_from_watchlist" };
      } else {
        await prisma.watchlistItem.create({
          data: { userId, [dataKey]: contentId },
        });
        result = { action: "added_to_watchlist" };
      }
    } else if (actionType === "history") {
      // History isn't toggled, it's just recorded/upserted.
      // We'll create a new record if not exists, or update the timestamp if it does.
      const existing = await prisma.history.findFirst({
        where: { userId, [dataKey]: contentId },
      });
      if (existing) {
        await prisma.history.update({
          where: { id: existing.id },
          data: { createdAt: new Date() }, // Refresh timestamp
        });
      } else {
        await prisma.history.create({ data: { userId, [dataKey]: contentId } });
      }
      result = { action: "history_updated" };
    } else {
      return json({ error: "Unknown actionType" }, { status: 400 });
    }

    return json(result);
  } catch (error: any) {
    console.error("Interact API Error:", error);
    return json({ error: "Internal Server Error" }, { status: 500 });
  }
}
