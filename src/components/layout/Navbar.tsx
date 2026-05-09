"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Film, Heart, LayoutDashboard, LogOut, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
};

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      const payload = (await response.json().catch(() => null)) as
        | { authenticated?: boolean; user?: SessionUser | null }
        | null;

      if (!active) {
        return;
      }

      setUser(payload?.authenticated ? payload.user ?? null : null);
    }

    loadSession();

    return () => {
      active = false;
    };
  }, [pathname]);

  const navItems = useMemo(() => {
    const items: { href: string; label: string }[] = [
      { href: "/", label: "خانه" },
      { href: "/movies", label: "فیلم‌ها" },
    ];

    if (user) {
      items.push({ href: "/watchlist", label: "واچ‌لیست" });
    }

    if (user?.role === "ADMIN") {
      items.push({ href: "/admin", label: "مدیریت" });
    }

    return items;
  }, [user]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.replace("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group inline-flex items-center gap-2">
          <div className="rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 p-2 text-slate-950">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan-300">MovieHub</p>
            <p className="text-xs text-slate-400 group-hover:text-slate-300">کشف فیلم با تجربه فارسی</p>
          </div>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-slate-800 text-cyan-300" : "text-slate-300 hover:bg-slate-900 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <Link href="/watchlist" className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-slate-800 hover:text-cyan-300">
              <Heart className="h-4 w-4" />
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-slate-800 hover:text-cyan-300">
              <LayoutDashboard className="h-4 w-4" />
            </Link>
          )}
          <div className="hidden items-center gap-1 rounded-xl border border-slate-800 px-2 py-1 text-xs text-slate-300 sm:inline-flex">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            {user ? user.name : "حساب مهمان"}
          </div>
          {user ? (
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="ml-1 h-4 w-4" />
              خروج
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link href="/login">ورود</Link>
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
}

