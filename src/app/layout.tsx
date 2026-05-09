import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans-main",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display-main",
});

export const metadata: Metadata = {
  title: "مووی‌هاب | کشف و امتیازدهی فیلم‌ها",
  description:
    "مووی‌هاب یک پلتفرم مدرن برای کشف فیلم است که در آن کاربران می‌توانند فیلم‌ها را جستجو کنند، امتیاز بدهند، نقد بنویسند و واچ‌لیست خود را مدیریت کنند.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={`${sans.variable} ${display.variable}`}>
      <body className="flex min-h-screen flex-col text-foreground antialiased">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-8 sm:px-6 lg:px-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

