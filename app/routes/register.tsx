import { useState } from "react";
import {
  json,
  redirect,
  type ActionFunctionArgs,
  type MetaFunction,
} from "@remix-run/node";
import {
  Form,
  Link,
  useActionData,
  useSearchParams,
  useNavigation,
} from "@remix-run/react";
import { createUserSession } from "~/utils/auth.server";
import { prisma } from "~/db.server";
import bcrypt from "bcryptjs";
import { Loader2 } from "lucide-react";

export const meta: MetaFunction = () => {
  return [{ title: "Register - HilalStream" }];
};

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const name = String(formData.get("name"));
  const email = String(formData.get("email"));
  const password = String(formData.get("password"));
  const redirectTo = String(formData.get("redirectTo") || "/");

  if (!email || !password || !name) {
    return json({ error: "All fields are required" }, { status: 400 });
  }

  // Check existing user
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return json({ error: "Email is already registered" }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });

  return createUserSession(String(user.id), redirectTo);
}

export default function Register() {
  const actionData = useActionData<typeof action>();
  const [searchParams] = useSearchParams();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const redirectTo = searchParams.get("redirectTo") || "/";

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative flair */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-400 to-indigo-500 shadow-[0_0_20px_rgba(20,184,166,0.5)]"></div>

        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-1 mb-6 group">
            <div className="w-8 h-8 rounded-full border-2 border-amber-500 flex items-center justify-center">
              <div className="w-3 h-3 bg-amber-500 rotate-45 group-hover:rotate-90 transition-transform duration-500"></div>
            </div>
            <span className="text-2xl font-bold tracking-tighter text-white">
              Hilal<span className="text-amber-500">Stream</span>
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">
            Create an Account
          </h1>
          <p className="text-slate-400">
            Join to curate your ultimate watchlist.
          </p>
        </div>

        <Form method="post" className="space-y-5">
          <input type="hidden" name="redirectTo" value={redirectTo} />

          {actionData?.error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg text-sm text-center">
              {actionData.error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              required
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-all placeholder:text-slate-500"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-all placeholder:text-slate-500"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              minLength={6}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500 transition-all"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold py-3 px-4 rounded-lg transition shadow-[0_0_15px_rgba(251,191,36,0.3)] hover:shadow-[0_0_25px_rgba(251,191,36,0.5)] flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed mt-4"
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              "Register"
            )}
          </button>
        </Form>

        <div className="mt-6 text-center text-slate-400 text-sm">
          Already have an account?{" "}
          <Link
            to={`/login?redirectTo=${encodeURIComponent(redirectTo)}`}
            className="text-amber-500 hover:text-amber-400 hover:underline"
          >
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
}
