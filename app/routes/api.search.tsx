import { json } from "@remix-run/node";
import type { ActionFunctionArgs } from "@remix-run/node";
import { searchCatalog } from "~/data/catalog.server";

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const query = String(formData.get("query") ?? "");

  if (!query.trim()) {
    return json([], { status: 200 });
  }

  const results = await searchCatalog(query);
  return json(results);
}
