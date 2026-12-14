"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Eye,
  EyeOff,
  LinkIcon,
  LockKeyhole,
  RotateCw,
} from "lucide-react";
import { ApiError, resetPassword, verifyResetToken } from "@/lib/api";
import { useLanguage } from "@/lib/language-context";
import AuthShell, {
  authErrorClass,
  authErrorKey,
  authInputClass,
  authLinkClass,
  authPrimaryButtonClass,
  authSpinnerClass,
} from "./AuthShell";

const ctaClass =
  "mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white transition hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200";

export default function ResetPasswordForm() {
  const { t } = useLanguage();
  const token = useSearchParams().get("token")?.trim() ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [tokenExpired, setTokenExpired] = useState(false);
  // Check the link as soon as the page opens, so an old or used link
  // shows the "expired" screen instead of the form.
  const [checkingToken, setCheckingToken] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setCheckingToken(false);
      return;
    }

    let cancelled = false;
    setCheckingToken(true);

    verifyResetToken(token)
      .then(() => {
        if (!cancelled) setTokenExpired(false);
      })
      .catch((verifyError) => {
        if (cancelled) return;
        if (verifyError instanceof ApiError && verifyError.status === 400) {
          setTokenExpired(true);
        } else {
          // Network or server problem: still show the form,
          // submitting will report the real error.
          console.error("Failed to verify reset link:", verifyError);
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingToken(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    if (password !== confirmPassword) {
      setError(t("auth.passwordMismatch"));
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (resetError) {
      console.error("Failed to reset password:", resetError);
      // Backend answers 400 only when the token is invalid, expired or already used.
      if (resetError instanceof ApiError && resetError.status === 400) {
        setTokenExpired(true);
      } else {
        const key = authErrorKey(resetError);
        setError(key ? t(key) : t("auth.genericError"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <AuthShell>
        <div className="py-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
            <Check size={26} />
          </span>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight">
            {t("auth.passwordUpdated")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            {t("auth.passwordUpdatedDescription")}
          </p>
          <Link href="/login" className={ctaClass}>
            {t("auth.continueToLogin")} <ArrowRight size={16} />
          </Link>
        </div>
      </AuthShell>
    );
  }

  if (checkingToken) {
    return (
      <AuthShell>
        <div
          role="status"
          className="flex flex-col items-center gap-4 py-12 text-sm text-neutral-500 dark:text-neutral-400"
        >
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900 dark:border-neutral-700 dark:border-t-white" />
          {t("auth.checkingResetLink")}
        </div>
      </AuthShell>
    );
  }

  if (!token || tokenExpired) {
    return (
      <AuthShell>
        <div role="alert" className="py-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
            {tokenExpired ? <Clock size={24} /> : <LinkIcon size={24} />}
          </span>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight">
            {tokenExpired
              ? t("auth.expiredResetLink")
              : t("auth.invalidResetLink")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            {tokenExpired
              ? t("auth.expiredResetLinkDescription")
              : t("auth.invalidResetLinkDescription")}
          </p>
          <Link href="/forgot-password" className={ctaClass}>
            <RotateCw size={16} /> {t("auth.resendResetLink")}
          </Link>
          <p className="mt-5 text-sm">
            <Link href="/login" className={authLinkClass}>
              {t("auth.backToLogin")}
            </Link>
          </p>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <p className="text-sm font-medium text-violet-700 dark:text-violet-300">
        {t("auth.forgotEyebrow")}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {t("auth.resetTitle")}
      </h2>
      <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
        {t("auth.resetDescription")}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
        <div>
          <label htmlFor="new-password" className="mb-2 block text-sm font-medium">
            {t("auth.newPassword")}
          </label>
          <div className="relative">
            <LockKeyhole
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <input
              id="new-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              autoFocus
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t("auth.passwordPlaceholder")}
              className={`${authInputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={
                showPassword ? t("auth.hidePassword") : t("auth.showPassword")
              }
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="mb-2 block text-sm font-medium"
          >
            {t("auth.confirmPassword")}
          </label>
          <div className="relative">
            <LockKeyhole
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder={t("auth.confirmPasswordPlaceholder")}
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
              {t("auth.updatingPassword")}
            </>
          ) : (
            <>
              {t("auth.updatePassword")}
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
    </AuthShell>
  );
}
