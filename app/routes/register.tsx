import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { stiffness: 300, damping: 24 } as const,
  },
};

export default function Register() {
  const actionData = useActionData<typeof action>();
  const [searchParams] = useSearchParams();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const redirectTo = searchParams.get("redirectTo") || "/";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row font-sans selection:bg-[#D4AF37] selection:text-black overflow-y-auto">
      {/* Left Column - Branding (Hidden on small screens) */}
      <div className="relative hidden md:flex md:w-1/2 lg:w-[55%] flex-col justify-between p-12 lg:p-24 overflow-hidden border-r border-white/5 md:order-last">
        {/* Background glow & noise */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-neutral-900/40 via-black to-black" />
        <div className="absolute -right-[20%] bottom-[20%] w-[800px] h-[800px] bg-[#D4AF37]/5 blur-[120px] rounded-full pointer-events-none" />

        {/* Brand */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10"
        >
          <Link to="/" className="inline-flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-full border border-[#D4AF37]/30 flex items-center justify-center bg-black/50 overflow-hidden relative">
              <div className="w-4 h-4 bg-gradient-to-r from-[#BF953F] to-[#B38728] rotate-45 group-hover:rotate-180 transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]" />
            </div>
            <span className="text-3xl font-bold tracking-tighter uppercase">
              Hilal<span className="text-[#D4AF37]">Stream</span>
            </span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mb-8"
        >
          <h2 className="text-5xl lg:text-7xl font-serif font-light leading-tight tracking-tight mb-8">
            Join <br />
            The{" "}
            <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-[#BF953F] via-[#FCF6BA] to-[#B38728]">
              Elite
            </span>
            .
          </h2>
          <p className="max-w-md text-neutral-400 font-light text-lg leading-relaxed">
            Create an account and gain unlimited access to our masterfully
            curated collection.
          </p>
        </motion.div>
      </div>

      {/* Right Column - Form */}
      <div className="w-full md:w-1/2 lg:w-[45%] flex items-center justify-center p-6 sm:p-12 relative overflow-y-auto">
        <div className="w-full max-w-md relative z-10 py-10">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-14"
          >
            <motion.div
              variants={itemVariants}
              className="md:hidden mb-12 flex justify-center w-full"
            >
              <Link to="/" className="inline-flex items-center gap-3 group">
                <div className="w-8 h-8 rounded-full border border-[#D4AF37]/30 flex items-center justify-center bg-black/50 overflow-hidden relative">
                  <div className="w-2.5 h-2.5 bg-gradient-to-r from-[#BF953F] to-[#B38728] rotate-45 group-hover:rotate-180 transition-transform duration-700" />
                </div>
                <span className="text-xl font-bold tracking-tighter uppercase">
                  Hilal<span className="text-[#D4AF37]">Stream</span>
                </span>
              </Link>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-3xl sm:text-4xl font-serif font-light mb-2 sm:mb-4"
            >
              Membership
            </motion.h1>
            <motion.p
              variants={itemVariants}
              className="text-neutral-500 text-sm font-light"
            >
              Fill out the form below to become a member.
            </motion.p>
          </motion.div>

          <Form method="post" className="space-y-10">
            <input type="hidden" name="redirectTo" value={redirectTo} />

            <AnimatePresence>
              {actionData?.error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-[#D4AF37] text-sm font-medium tracking-wide border-l-2 border-[#D4AF37] pl-4 py-1"
                >
                  {actionData.error}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div variants={itemVariants} className="space-y-10">
              <div className="relative group">
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  className="peer w-full bg-transparent border-b border-white/20 px-0 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors duration-500 placeholder-transparent font-light"
                  placeholder="John Doe"
                />
                <label
                  htmlFor="name"
                  className="absolute left-0 -top-4 text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 peer-placeholder-shown:text-base peer-placeholder-shown:top-3 peer-placeholder-shown:text-neutral-600 peer-focus:-top-4 peer-focus:text-[10px] peer-focus:text-[#D4AF37] transition-all duration-300 pointer-events-none"
                >
                  Full Name
                </label>
              </div>

              <div className="relative group">
                <input
                  type="email"
                  name="email"
                  id="email"
                  required
                  className="peer w-full bg-transparent border-b border-white/20 px-0 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors duration-500 placeholder-transparent font-light"
                  placeholder="name@example.com"
                />
                <label
                  htmlFor="email"
                  className="absolute left-0 -top-4 text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 peer-placeholder-shown:text-base peer-placeholder-shown:top-3 peer-placeholder-shown:text-neutral-600 peer-focus:-top-4 peer-focus:text-[10px] peer-focus:text-[#D4AF37] transition-all duration-300 pointer-events-none"
                >
                  Email Address
                </label>
              </div>

              <div className="relative group">
                <input
                  type="password"
                  name="password"
                  id="password"
                  required
                  minLength={6}
                  className="peer w-full bg-transparent border-b border-white/20 px-0 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors duration-500 placeholder-transparent font-light"
                  placeholder="••••••••"
                />
                <label
                  htmlFor="password"
                  className="absolute left-0 -top-4 text-[10px] uppercase tracking-[0.2em] font-medium text-neutral-500 peer-placeholder-shown:text-base peer-placeholder-shown:top-3 peer-placeholder-shown:text-neutral-600 peer-focus:-top-4 peer-focus:text-[10px] peer-focus:text-[#D4AF37] transition-all duration-300 pointer-events-none"
                >
                  Password
                </label>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="pt-8">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full relative group overflow-hidden bg-white text-black py-4 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-500 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] active:scale-95"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#BF953F] via-[#FCF6BA] to-[#B38728] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative flex items-center justify-center">
                  {isSubmitting ? (
                    <Loader2 className="animate-spin text-black" size={20} />
                  ) : (
                    <span className="font-bold text-xs uppercase tracking-[0.2em] relative z-10 transition-colors duration-500">
                      Apply Now
                    </span>
                  )}
                </div>
              </button>
            </motion.div>
          </Form>

          <motion.div variants={itemVariants} className="mt-16 text-center">
            <Link
              to={`/login?redirectTo=${encodeURIComponent(redirectTo)}`}
              className="inline-block relative text-[11px] uppercase tracking-[0.15em] text-neutral-500 hover:text-white transition-colors duration-300 pb-1 group"
            >
              Already Elite? Sign In
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-[#D4AF37] transition-all duration-500 group-hover:w-full" />
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
