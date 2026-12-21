"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSession, type SessionUser } from "@/components/session-provider";
import { useShop } from "@/components/shop-provider";
import { ArrowRight, Check, Eye, EyeOff, Lock, User } from "@/components/icons";
import type { AccountCopy } from "@/lib/account-copy";
import type { Locale } from "@/lib/types";

type Mode = "login" | "register" | "verify" | "forgot" | "reset";

interface Pending {
  email?: string;
  devCode?: string;
  resendIn?: number;
}

export function AuthForm({
  copy,
  next,
  initialMode,
  locale,
}: {
  copy: AccountCopy["auth"];
  next?: string;
  initialMode: "login" | "register";
  locale: Locale;
}) {
  const router = useRouter();
  const { path } = useShop();
  const { setUser } = useSession();

  const [mode, setMode] = useState<Mode>(initialMode);
  // The code steps belong to the tab the user came from, so the underline stays put.
  const [tab, setTab] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const waitTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const isLogin = mode === "login";
  const isCodeStep = mode === "verify" || mode === "reset";
  const needsPassword = mode === "login" || mode === "register" || mode === "reset";

  function startWait(seconds: number) {
    setWait(seconds);
    if (waitTimer.current) clearInterval(waitTimer.current);
    waitTimer.current = setInterval(() => {
      setWait((value) => {
        if (value <= 1 && waitTimer.current) clearInterval(waitTimer.current);
        return value > 0 ? value - 1 : 0;
      });
    }, 1000);
  }

  useEffect(() => {
    return () => {
      if (waitTimer.current) clearInterval(waitTimer.current);
    };
  }, []);

  const switchMode = (target: Mode) => {
    setMode(target);
    if (target === "login" || target === "register") setTab(target);
    setError(null);
    setInfo(null);
    setShowPassword(false);
    setCode("");
    if (target !== "verify" && target !== "reset") setDevCode(null);
  };

  function showError(code: string | undefined) {
    const key = (code ?? "generic") as keyof typeof copy.errors;
    setError(copy.errors[key] ?? copy.errors.generic);
  }

  function finish(user: SessionUser) {
    setUser(user);
    const target = user.role === "ADMIN" ? path("/admin") : next ?? path("/account");
    router.push(target);
    router.refresh();
  }

  /** One place for the four JSON endpoints: same error handling every time. */
  async function call(pathname: string, body: Record<string, unknown>) {
    const response = await fetch(pathname, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...body, locale }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      user?: SessionUser;
      error?: string;
      pending?: string;
      resendIn?: number;
      devCode?: string;
      canResend?: boolean;
    };
    return { ok: response.ok, data };
  }

  async function resend(purpose: "verify_email" | "reset_password") {
    const { ok, data } = await call("/api/auth/resend", { email, purpose });
    if (!ok) {
      showError(data.error);
      return;
    }
    startWait(data.resendIn ?? 60);
    setDevCode(data.devCode ?? null);
    setInfo(copy.resent);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      if (mode === "register") {
        const { ok, data } = await call("/api/auth/register", { name, email, password });
        if (!ok) {
          showError(data.error);
          return;
        }
        setMode("verify");
        setInfo(null);
        setDevCode(data.devCode ?? null);
        startWait(data.resendIn ?? 60);
        return;
      }

      if (mode === "forgot") {
        const { ok, data } = await call("/api/auth/forgot", { email });
        if (!ok) {
          showError(data.error);
          return;
        }
        setMode("reset");
        setInfo(copy.forgotSent);
        setDevCode(data.devCode ?? null);
        startWait(data.resendIn ?? 60);
        return;
      }

      if (mode === "verify" || mode === "reset") {
        const endpoint = mode === "verify" ? "/api/auth/verify" : "/api/auth/reset";
        const { ok, data } = await call(endpoint, mode === "verify" ? { email, code } : { email, code, password });
        if (!ok || !data.user) {
          showError(data.error);
          return;
        }
        finish(data.user);
        return;
      }

      const { ok, data } = await call("/api/auth/login", { email, password });
      if (!ok || !data.user) {
        if (data.error === "email_unverified") {
          setMode("verify");
          setCode("");
          showError("email_unverified");
          await resend("verify_email");
          return;
        }
        showError(data.error);
        return;
      }
      finish(data.user);
    } catch {
      setError(copy.errors.network);
    } finally {
      setPending(false);
    }
  }

  const title =
    mode === "login"
      ? copy.loginTitle
      : mode === "register"
        ? copy.registerTitle
        : mode === "verify"
          ? copy.verifyTitle
          : mode === "forgot"
            ? copy.forgotTitle
            : copy.resetTitle;

  const lead =
    mode === "login"
      ? copy.loginLead
      : mode === "register"
        ? copy.registerLead
        : mode === "verify"
          ? copy.verifyLead
          : mode === "forgot"
            ? copy.forgotLead
            : copy.resetLead;

  const submitLabel =
    mode === "login"
      ? copy.submitLogin
      : mode === "register"
        ? copy.submitRegister
        : mode === "verify"
          ? copy.verifySubmit
          : mode === "forgot"
            ? copy.forgotSubmit
            : copy.resetSubmit;

  return (
    <div className="w-full">
      <div className="flex items-center gap-6 border-b border-line" role="tablist">
        {(["login", "register"] as const).map((name) => {
          const active = tab === name;
          return (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchMode(name)}
              className={`relative -mb-px pb-3 text-[13px] transition-colors ${
                active ? "text-chalk" : "text-dim hover:text-mist"
              }`}
            >
              {name === "login" ? copy.tabLogin : copy.tabRegister}
              <span
                className={`absolute inset-x-0 -bottom-px h-px transition-colors ${
                  active ? "bg-signal" : "bg-transparent"
                }`}
              />
            </button>
          );
        })}
        <span className="ms-auto pb-3 font-display text-[13px] text-dim">LARA</span>
      </div>

      <h1 className="mt-6 font-display text-[26px] leading-[1.4]">{title}</h1>
      {mode === "verify" ? (
        <ol className="mt-5 flex items-center gap-2.5 text-[13px] text-dim">
          <li className="flex items-center gap-1.5">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-line text-[13px]">
              <Check className="h-3 w-3" />
            </span>
            {copy.stepAccount}
          </li>
          <span className="h-px w-5 bg-line" />
          <li className="flex items-center gap-1.5 text-chalk">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-signal text-[13px] text-signal">
              ۲
            </span>
            {copy.stepCode}
          </li>
        </ol>
      ) : null}

      <p className="mt-2.5 text-[13px] leading-[1.9] text-mist">{lead}</p>

      {isCodeStep ? (
        <div className="mt-4 flex items-center gap-3 rounded-[10px] border border-line bg-surface px-3.5 py-2.5">
          <span className="text-[13px] text-dim">{copy.email}</span>
          <span dir="ltr" className="truncate text-[13px] text-chalk">
            {email}
          </span>
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="ms-auto shrink-0 text-[13px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
          >
            {copy.changeEmail}
          </button>
        </div>
      ) : null}

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate={false}>
        {mode === "register" && (
          <label className="block">
            <span className="eyebrow">{copy.name}</span>
            <span className="relative mt-2 block">
              <User className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dim" />
              <input
                required
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={copy.namePlaceholder}
                className="field ps-10"
                maxLength={60}
              />
            </span>
          </label>
        )}

        {mode !== "verify" && mode !== "reset" && (
          <label className="block">
            <span className="eyebrow">{copy.email}</span>
            <input
              required
              type="email"
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={copy.emailPlaceholder}
              className="field mt-2 text-start"
              maxLength={160}
            />
          </label>
        )}

        {isCodeStep && (
          <label className="block">
            <span className="eyebrow">{copy.verifyCode}</span>
            <input
              required
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="••••••"
              className="field mt-2.5 h-[68px] text-center font-display text-[26px] tracking-[0.4em] tabular-nums"
              maxLength={6}
              autoFocus
            />
            <span className="mt-2 flex items-center justify-between gap-3 text-[13px] text-dim">
              <span>{copy.codeHint}</span>
              <span dir="ltr" className="tabular-nums">
                {code.length}/6
              </span>
            </span>
          </label>
        )}

        {needsPassword && (
          <label className="block">
            <span className="eyebrow">
              {mode === "reset" ? copy.newPassword : copy.password}
            </span>
            <span className="relative mt-2 block">
              <input
                required
                type={showPassword ? "text" : "password"}
                dir={password ? "ltr" : "rtl"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="field pe-12 text-start"
                minLength={mode === "login" ? 1 : 8}
                maxLength={72}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? copy.hidePassword : copy.showPassword}
                aria-pressed={showPassword}
                className="absolute top-1/2 end-0.5 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[8px] text-dim transition-colors duration-150 hover:text-chalk"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </span>
            {mode !== "login" && (
              <span className="mt-1.5 block text-[13px] leading-relaxed text-dim">
                {copy.passwordPlaceholder}
              </span>
            )}
          </label>
        )}

        {error && (
          <p
            role="alert"
            className="border-s-2 border-signal bg-signal-soft px-3 py-2 text-[13px] leading-relaxed text-signal"
          >
            {error}
          </p>
        )}

        {info && !error && (
          <p className="border-s-2 border-line bg-surface px-3 py-2 text-[13px] leading-relaxed text-mist">
            {info}
          </p>
        )}

        {devCode && (
          <div className="border border-dashed border-signal/45 bg-signal-soft px-3 py-2.5">
            <p className="text-[13px] leading-relaxed text-dim">{copy.devCodeTitle}</p>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <span
                dir="ltr"
                className="font-display text-[22px] leading-none tracking-[0.28em] text-chalk tabular-nums"
              >
                {devCode}
              </span>
              {isCodeStep && (
                <button
                  type="button"
                  onClick={() => {
                    setCode(devCode);
                    setError(null);
                  }}
                  className="shrink-0 border border-line px-2.5 py-1.5 text-[13px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
                >
                  {copy.devCodeUse}
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-dim">{copy.devCodeHint}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary mt-1 h-11 w-full disabled:opacity-60"
        >
          {pending
            ? mode === "verify"
              ? copy.verifying
              : mode === "reset"
                ? copy.resetting
                : copy.submitting
            : submitLabel}
          <ArrowRight className="h-4 w-4 rtl-flip" />
        </button>

        {(mode === "verify" || mode === "reset") && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
            <button
              type="button"
              onClick={() => void resend(mode === "verify" ? "verify_email" : "reset_password")}
              disabled={wait > 0 || pending}
              className="text-mist underline decoration-line underline-offset-4 transition-colors hover:text-chalk disabled:no-underline disabled:opacity-50"
            >
              {wait > 0 ? copy.resendIn.replace("{seconds}", String(wait)) : copy.resend}
            </button>
            {mode === "reset" && (
              <button
                type="button"
                onClick={() => switchMode("login")}
                className="text-dim transition-colors hover:text-chalk"
              >
                {copy.backToLogin}
              </button>
            )}
          </div>
        )}

        {mode === "login" && (
          <button
            type="button"
            onClick={() => switchMode("forgot")}
            className="block w-full text-start text-[13px] text-dim transition-colors hover:text-chalk"
          >
            {copy.forgot}
          </button>
        )}

        {(mode === "forgot" || mode === "reset") && (
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="block w-full text-start text-[13px] text-dim transition-colors hover:text-chalk"
          >
            {copy.backToLogin}
          </button>
        )}
      </form>

      {mode === "login" || mode === "register" ? (
        <>
          <div className="mt-6 flex items-center gap-3 text-[13px] text-dim">
            <span className="h-px flex-1 bg-line-soft" />
            {copy.or}
            <span className="h-px flex-1 bg-line-soft" />
          </div>

          <Link
            href={path("/collections/all")}
            className="mt-4 flex h-11 w-full items-center justify-center gap-2 border border-line text-[13px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
          >
            {copy.guest}
            <ArrowRight className="h-3.5 w-3.5 rtl-flip" />
          </Link>
        </>
      ) : null}

      <p className="mt-6 flex items-start gap-2 border-t border-line-soft pt-5 text-[13px] leading-[1.9] text-dim">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
        {copy.securityNote}
      </p>
      <p className="mt-3 text-[13px] leading-[1.9] text-dim">{copy.adminHint}</p>
    </div>
  );
}
