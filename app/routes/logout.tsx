import type { ActionFunctionArgs } from "@remix-run/node";
import { logout } from "~/utils/auth.server";

export async function action({ request }: ActionFunctionArgs) {
  return logout(request);
}

// Redirect if someone tries to navigate directly to it via GET
export async function loader({ request }: ActionFunctionArgs) {
  return logout(request);
}
