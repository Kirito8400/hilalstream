import { json } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { searchCatalog, getFeaturedContent } from "~/data/catalog.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q") || "";

  if (!query.trim()) {
    const featured = await getFeaturedContent();
    return json(featured);
  }

  const results = await searchCatalog(query);
  return json(results);
}
