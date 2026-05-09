"use client";

import { Suspense, type FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextUrl = useMemo(() => {
    const next = searchParams.get("next") ?? "/";
    return next.startsWith("/") ? next : "/";
  }, [searchParams]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        password,
      }),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as
        | { error?: string | { fieldErrors?: Record<string, string[]> } }
        | null;
      setError(typeof payload?.error === "string" ? payload.error : "ثبت‌نام انجام نشد. اطلاعات را بررسی کنید.");
      setSubmitting(false);
      return;
    }

    router.replace(nextUrl);
    router.refresh();
  };

  return (
    <Card className="border-slate-800/80 bg-slate-900/70">
      <CardHeader>
        <CardTitle className="text-2xl">ایجاد حساب کاربری</CardTitle>
        <p className="text-sm text-slate-400">اطلاعات خود را وارد کنید تا حساب کاربری شما ایجاد شود.</p>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-1.5">
            <Label htmlFor="name">نام و نام خانوادگی</Label>
            <Input id="name" placeholder="نام شما" value={name} onChange={(event) => setName(event.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">ایمیل</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">رمز عبور</Label>
            <Input
              id="password"
              type="password"
              placeholder="یک رمز عبور بسازید"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>
          {error && <p className="text-sm text-rose-300">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "در حال ثبت‌نام..." : "ثبت‌نام"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-400">
          قبلا ثبت‌نام کرده‌اید؟{" "}
          <Link href="/login" className="text-cyan-300 hover:text-cyan-200">
            ورود
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md">
      <Suspense
        fallback={
          <Card className="border-slate-800/80 bg-slate-900/70">
            <CardContent className="p-10 text-center text-sm text-slate-400">در حال بارگذاری فرم ثبت‌نام...</CardContent>
          </Card>
        }
      >
        <RegisterForm />
      </Suspense>
    </div>
  );
}

