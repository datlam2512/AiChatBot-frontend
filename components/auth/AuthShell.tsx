"use client";

import type { ReactNode } from "react";
import { MessageCircle, Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import LanguageSwitcher from "@/components/language/LanguageSwitcher";

/** Shared two-column frame (brand hero + form card) for all auth pages. */
export default function AuthShell({ children }: { children: ReactNode }) {
  const { t } = useLanguage();

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-x-hidden bg-[#f7f8fc] px-3 py-[max(1.25rem,env(safe-area-inset-top))] text-neutral-900 dark:bg-[#090b12] dark:text-neutral-100 sm:px-6 sm:py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-300/30 blur-3xl dark:bg-violet-600/15" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-500/10" />

      <div className="relative grid w-full max-w-md overflow-hidden rounded-3xl border md:max-w-5xl md:rounded-[2rem] border-white/80 bg-white/80 shadow-[0_32px_100px_-40px_rgba(27,39,94,0.3)] backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/80 dark:shadow-black/40 md:min-h-[620px] md:grid-cols-[1fr_0.95fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-10 text-white md:flex lg:p-12">
          <div className="absolute -right-24 -top-20 h-72 w-72 rounded-full border border-white/15" />
          <div className="absolute -right-10 -top-6 h-44 w-44 rounded-full border border-white/15" />
          <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

          <div className="relative flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20 backdrop-blur">
              <Sparkles size={22} />
            </span>
            <span className="text-lg font-semibold tracking-tight">AI Chat</span>
          </div>

          <div className="relative max-w-md">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
              <MessageCircle size={26} />
            </div>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight lg:text-5xl">
              {t("auth.heroTitle")}
            </h1>
            <p className="mt-5 max-w-sm text-base leading-7 text-white/75">
              {t("auth.heroDescription")}
            </p>
            <div className="mt-8 flex items-center gap-2 text-sm text-white/75">
              <span className="flex -space-x-2">
                <span className="h-7 w-7 rounded-full border-2 border-violet-500 bg-sky-300" />
                <span className="h-7 w-7 rounded-full border-2 border-violet-500 bg-amber-300" />
                <span className="h-7 w-7 rounded-full border-2 border-violet-500 bg-rose-300" />
              </span>
              <span>{t("auth.heroTagline")}</span>
            </div>
          </div>

          <p className="relative text-xs text-white/55">
            {t("auth.heroFooter")}
          </p>
        </section>

        <section className="flex items-center justify-center px-5 py-7 sm:px-10 sm:py-10 md:px-12 lg:px-16">
          <div className="w-full max-w-sm">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold md:hidden">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300">
                  <Sparkles size={18} />
                </span>
                AI Chat
              </div>
              <LanguageSwitcher />
            </div>

            {children}
          </div>
        </section>
      </div>
    </main>
  );
}

/** Class names shared by auth form controls so every page looks the same. */
export const authInputClass =
  "h-12 w-full rounded-xl border border-neutral-200 bg-white/80 pl-11 text-sm outline-none transition placeholder:text-neutral-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:border-neutral-700 dark:bg-neutral-950/60 dark:focus:border-violet-400 dark:focus:ring-violet-400/10";

export const authPrimaryButtonClass =
  "flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white shadow-lg shadow-neutral-900/10 transition hover:-translate-y-0.5 hover:bg-neutral-700 disabled:translate-y-0 disabled:cursor-wait disabled:opacity-70 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200 dark:shadow-black/20";

export const authSpinnerClass =
  "h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white dark:border-neutral-900/30 dark:border-t-neutral-900";

export const authErrorClass =
  "rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-300";

export const authLinkClass =
  "font-semibold text-violet-700 hover:text-violet-600 dark:text-violet-300 dark:hover:text-violet-200";

/** Maps backend error details on auth endpoints to translated messages. */
export function authErrorKey(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  switch (message) {
    case "Invalid email or password":
      return "auth.invalidCredentials" as const;
    case "Email already registered":
      return "auth.emailAlreadyRegistered" as const;
    case "Email is not registered":
      return "auth.emailNotRegistered" as const;
    case "Too many requests, please try again later":
      return "auth.tooManyRequests" as const;
    case "Could not send reset email, please try again later":
      return "auth.resetEmailFailed" as const;
    case "Invalid or expired reset token":
      return "auth.expiredResetLinkDescription" as const;
    default:
      return null;
  }
}
