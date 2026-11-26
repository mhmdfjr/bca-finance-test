import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getRole } from "@/lib/role";
import { RoleSwitcher } from "@/components/RoleSwitcher";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pengajuan Kredit Kendaraan",
  description: "Aplikasi input dan approval pengajuan kredit kendaraan.",
};

export const instant = false;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const role = await getRole();

  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-muted/30 font-sans text-foreground">
        <header className="border-b border-border bg-background">
          <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="text-lg font-semibold text-foreground">
              Pengajuan Kredit Kendaraan
            </Link>
            <RoleSwitcher role={role} />
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
