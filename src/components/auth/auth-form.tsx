"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { clsx } from "clsx";
import { ArrowLeft, Eye, EyeOff, FlaskConical, Loader2, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/lib/auth";
import { passwordStrength } from "@/lib/supabase-auth";
import { Banner, Field, input } from "@/components/auth/form-parts";
import { schemas, STRENGTH, type Values } from "@/components/auth/schemas";

type Mode = "login" | "register" | "forgot";

export function AuthForm({ initialMode = "login" }: { initialMode?: Mode }) {
  const auth = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [show, setShow] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(schemas[mode]) as never, mode: "onSubmit" });
  const { register, handleSubmit, formState: { errors }, watch, reset } = form;
  const password = watch("password") ?? "";

  useEffect(() => {
    if (auth.status === "signedIn" || auth.status === "demo") router.replace("/");
  }, [auth.status, router]);

  const switchMode = (m: Mode) => {
    auth.clearMessages();
    reset({ email: form.getValues("email") });
    setMode(m);
  };

  const onSubmit = handleSubmit(async (v) => {
    if (mode === "login") await auth.signIn(v.email, v.password ?? "");
    else if (mode === "register") {
      const ok = await auth.signUp(v.name ?? "", v.email, v.password ?? "");
      if (ok) setMode("login");
    } else await auth.sendReset(v.email);
    reset({ email: v.email });
  });

  const title = { login: "Welcome back", register: "Create your account", forgot: "Reset your password" }[mode];
  const sub = {
    login: "Sign in to your statements and reports.",
    register: "One account works in Lensly and Ledgerly.",
    forgot: "Enter your email and we'll send a reset link.",
  }[mode];
  const cta = { login: "Sign in", register: "Create account", forgot: "Send reset link" }[mode];
  const strength = passwordStrength(password);

  return (
    <div className="card w-full max-w-md p-7 sm:p-8">
      {mode !== "login" && (
        <button type="button" onClick={() => switchMode("login")} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
          <ArrowLeft size={16} aria-hidden /> Back to sign in
        </button>
      )}
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      <p className="mb-5 mt-1 text-sm text-muted">{sub}</p>

      {!auth.configured && <Banner tone="warn">Sign-in isn&apos;t configured in this build. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (see the setup guide). You can still explore with sample data.</Banner>}
      {auth.error && <Banner tone="error">{auth.error}</Banner>}
      {auth.info && <Banner tone="info">{auth.info}</Banner>}

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {mode === "register" && (
          <Field label="Full name" icon={User} error={errors.name?.message}>
            <input {...register("name")} autoComplete="name" placeholder="Asha Patel" className={input} />
          </Field>
        )}
        <Field label="Email" icon={Mail} error={errors.email?.message}>
          <input {...register("email")} type="email" autoComplete="email" placeholder="you@example.com" className={input} />
        </Field>
        {mode !== "forgot" && (
          <Field label="Password" icon={Lock} error={errors.password?.message}>
            <input {...register("password")} type={show ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} className={input} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="text-muted hover:text-foreground">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </Field>
        )}
        {mode === "register" && (
          <>
            <div aria-live="polite">
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                <div className={clsx("h-full rounded-full transition-all duration-500", STRENGTH[strength].color)} style={{ width: `${(strength / 4) * 100}%` }} />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-muted">{STRENGTH[strength].label}</p>
            </div>
            <Field label="Confirm password" icon={ShieldCheck} error={errors.confirm?.message}>
              <input {...register("confirm")} type={show ? "text" : "password"} autoComplete="new-password" className={input} />
            </Field>
          </>
        )}
        {mode === "login" && (
          <div className="text-right">
            <button type="button" onClick={() => switchMode("forgot")} className="text-sm font-semibold text-brand hover:underline">Forgot password?</button>
          </div>
        )}
        <button
          type="submit"
          disabled={!auth.configured || auth.busy}
          className="grad-brand inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white shadow-lg shadow-rose-500/30 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {auth.busy && <Loader2 size={18} className="animate-spin" aria-hidden />} {cta}
        </button>
      </form>

      {mode !== "forgot" && (
        <>
          <p className="mt-5 text-center text-sm text-muted">
            {mode === "login" ? "New here?" : "Already have an account?"}{" "}
            <button type="button" onClick={() => switchMode(mode === "login" ? "register" : "login")} className="font-bold text-brand hover:underline">
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
          <div className="my-5 flex items-center gap-3 text-xs text-muted"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
          <button type="button" onClick={auth.enterDemo} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-surface text-sm font-bold transition hover:bg-surface-muted active:scale-[0.98]">
            <FlaskConical size={16} aria-hidden /> Explore with sample data
          </button>
          <p className="mt-2 text-center text-xs text-muted">Sample mode stays in this browser and isn&apos;t linked to an account.</p>
        </>
      )}
    </div>
  );
}
