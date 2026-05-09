import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-800 bg-slate-950/80">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">MovieHub</h3>
          <p className="mt-3 max-w-sm text-sm text-slate-400">
            یک پلتفرم فول‌استک برای کشف و امتیازدهی فیلم‌ها که با Next.js، Prisma و SQL Server ساخته شده است.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-300">بخش‌ها</h4>
          <div className="mt-3 space-y-2 text-sm text-slate-400">
            <Link href="/movies" className="block hover:text-cyan-300">
              مرور فیلم‌ها
            </Link>
            <Link href="/watchlist" className="block hover:text-cyan-300">
              واچ‌لیست من
            </Link>
            <Link href="/admin" className="block hover:text-cyan-300">
              داشبورد مدیریت
            </Link>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-300">پروژه دانشگاهی</h4>
          <p className="mt-3 text-sm text-slate-400">
            آماده‌شده برای نمایش قابلیت‌های CRUD، مدل‌سازی رابطه‌ای و طراحی رابط واکنش‌گرا.
          </p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} مووی‌هاب. توسعه‌یافته برای تمرین مهندسی وب مدرن.
      </div>
    </footer>
  );
}

