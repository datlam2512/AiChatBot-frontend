"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { register } from "@/lib/api";
import { useLanguage } from "@/lib/language-context";
import AuthShell, {
  authErrorClass,
  authErrorKey,
  authInputClass,
  authLinkClass,
  authPrimaryButtonClass,
  authSpinnerClass,
} from "./AuthShell";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const normalizedEmail = email.trim().toLowerCase();
    if (isRegister && password !== confirmPassword) {
      setError(t("auth.passwordMismatch"));
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (isRegister) {
        await register(normalizedEmail, password);
        setRegistered(true);
      } else {
        await login(normalizedEmail, password);
        router.replace("/");
      }
    } catch (submitError) {
      console.error(`Failed to ${mode}:`, submitError);
      const key = authErrorKey(submitError);
      if (key) {
        setError(t(key));
      } else if (submitError instanceof Error) {
        setError(submitError.message);
      } else {
        setError(t("auth.genericError"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      {registered ? (
        <div className="py-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
            <Check size={26} />
          </span>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight">
            {t("auth.accountCreated")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            {t("auth.accountCreatedDescription", {
              email: email.trim(),
            })}
          </p>
          <Link
            href="/login"
            className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white transition hover:bg-neutral-700 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            {t("auth.continueToLogin")} <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm font-medium text-violet-700 dark:text-violet-300">
            {isRegister ? t("auth.getStarted") : t("auth.welcomeBack")}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {isRegister ? t("auth.createTitle") : t("auth.loginTitle")}
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500 dark:text-neutral-400">
            {isRegister
              ? t("auth.createDescription")
              : t("auth.loginDescription")}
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
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={t("auth.emailPlaceholder")}
                  className={`${authInputClass} pr-4`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium">
                {t("auth.password")}
              </label>
              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  required
                  minLength={isRegister ? 8 : undefined}
                  maxLength={128}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={
                    isRegister
                      ? t("auth.passwordPlaceholder")
                      : t("auth.currentPasswordPlaceholder")
                  }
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

            {isRegister && (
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
            )}

            {error && (
              <p role="alert" className={authErrorClass}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={authPrimaryButtonClass}
            >
              {submitting ? (
                <>
                  <span className={authSpinnerClass} />
                  {isRegister ? t("auth.creatingAccount") : t("auth.signingIn")}
                </>
              ) : (
                <>
                  {isRegister ? t("auth.createAccount") : t("auth.signIn")}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {!isRegister && (
            <p className="mt-5 text-center text-sm">
              <Link href="/forgot-password" className={authLinkClass}>
                {t("auth.forgotPassword")}
              </Link>
            </p>
          )}

          <p
            className={`${isRegister ? "mt-7" : "mt-3"} text-center text-sm text-neutral-500 dark:text-neutral-400`}
          >
            {isRegister ? t("auth.alreadyHaveAccount") : t("auth.newToChat")}{" "}
            <Link href={isRegister ? "/login" : "/register"} className={authLinkClass}>
              {isRegister ? t("auth.signIn") : t("auth.createAccount")}
            </Link>
          </p>
          <p className="mt-8 text-center text-xs leading-5 text-neutral-400">
            {t("auth.responsibleUse")}
          </p>
        </>
      )}
    </AuthShell>
  );
}
