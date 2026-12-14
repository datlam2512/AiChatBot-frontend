"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Mail, MailCheck } from "lucide-react";
import { forgotPassword } from "@/lib/api";
import { useLanguage } from "@/lib/language-context";
import AuthShell, {
  authErrorClass,
  authErrorKey,
  authInputClass,
  authLinkClass,
  authPrimaryButtonClass,
  authSpinnerClass,
} from "./AuthShell";

export default function ForgotPasswordForm() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const send = async (target: string) => {
    setSubmitting(true);
    setError(null);
    try {
      await forgotPassword(target);
      setSentTo(target);
    } catch (sendError) {
      console.error("Failed to request password reset:", sendError);
      const key = authErrorKey(sendError);
      setError(key ? t(key) : t("auth.genericError"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    void send(email.trim().toLowerCase());
  };

  return (
    <AuthShell>
      {sentTo ? (
        <div className="py-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300">
            <MailCheck size={26} />
          </span>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight">
            {t("auth.resetLinkSent")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            {t("auth.resetLinkSentDescription", { email: sentTo })}
          </p>

          {error && (
            <p role="alert" className={`mt-5 text-left ${authErrorClass}`}>
              {error}
            </p>
          )}

          <Link
            href="/login"
            className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white transition hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            {t("auth.backToLogin")} <ArrowRight size={16} />
          </Link>
          <button
            type="button"
            onClick={() => void send(sentTo)}
            disabled={submitting}
            className={`mt-4 text-sm disabled:cursor-wait disabled:opacity-60 ${authLinkClass}`}
          >
            {submitting ? t("auth.sendingResetLink") : t("auth.resendLink")}
          </button>
        </div>
      ) : (
        <>
          <p className="text-sm font-medium text-violet-700 dark:text-violet-300">
            {t("auth.forgotEyebrow")}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {t("auth.forgotTitle")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            {t("auth.forgotDescription")}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium">
                {t("auth.email")}
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={t("auth.emailPlaceholder")}
                  className={`${authInputClass} pr-4`}
                />
              </div>
            </div>

            {error && (
              <p role="alert" className={authErrorClass}>
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className={authPrimaryButtonClass}>
              {submitting ? (
                <>
                  <span className={authSpinnerClass} />
                  {t("auth.sendingResetLink")}
                </>
              ) : (
                <>
                  {t("auth.sendResetLink")}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-sm">
            <Link
              href="/login"
              className={`inline-flex items-center gap-1.5 ${authLinkClass}`}
            >
              <ArrowLeft size={15} /> {t("auth.backToLogin")}
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
