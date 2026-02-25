import { json, redirect } from "@remix-run/node";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useSearchParams } from "@remix-run/react";
import {
  getSession,
  loginAdmin,
  createAdminSession,
} from "~/utils/session.server";
import { Shield, LogIn } from "lucide-react";

export async function loader({ request }: LoaderFunctionArgs) {
  const session = await getSession(request);
  if (session.get("adminUserId")) return redirect("/admin");
  return json({});
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");
  const redirectTo = String(formData.get("redirectTo") ?? "/admin");

  if (!username || !password) {
    return json(
      { error: "Username and password are required." },
      { status: 400 },
    );
  }

  const user = await loginAdmin(username, password);
  if (!user) {
    return json({ error: "Invalid credentials." }, { status: 401 });
  }

  return createAdminSession(user.id, redirectTo);
}

export default function AdminLogin() {
  const actionData = useActionData<typeof action>();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? "/admin";

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#E5A93D]/10 border border-[#E5A93D]/30 mb-4 shadow-[0_0_15px_rgba(229,169,61,0.2)]">
            <Shield className="text-[#E5A93D]" size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white">
            Hilal<span className="text-[#E5A93D]">Admin</span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm uppercase tracking-[0.2em] font-medium">
            System Authentication
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#E5A93D] to-transparent opacity-50" />
          <h2 className="text-xl font-semibold text-white mb-6">
            Sign in to Admin
          </h2>

          {actionData?.error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg mb-6 text-sm">
              {actionData.error}
            </div>
          )}

          <Form method="post" className="space-y-4">
            <input type="hidden" name="redirectTo" value={redirectTo} />

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Username
              </label>
              <input
                type="text"
                name="username"
                required
                autoFocus
                className="w-full bg-black/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-[#E5A93D] focus:ring-1 focus:ring-[#E5A93D] transition placeholder:text-neutral-600"
                placeholder="admin"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                name="password"
                required
                className="w-full bg-black/50 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-[#E5A93D] focus:ring-1 focus:ring-[#E5A93D] transition placeholder:text-neutral-600"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#E5A93D] hover:bg-white text-black font-bold py-3 rounded-2xl transition flex items-center justify-center gap-2 mt-4 uppercase tracking-[0.1em] text-sm"
            >
              <LogIn size={18} />
              Sign In
            </button>
          </Form>
        </div>
      </div>
    </div>
  );
}
