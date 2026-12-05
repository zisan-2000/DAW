import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AuthSessionProvider from "@/lib/session-provider";
import "../../public-site.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthSessionProvider>
      <main className="public-site min-h-screen px-4 py-6">
        <Link href="/" className="au-link mx-auto flex w-fit items-center gap-2">
          <ArrowLeft className="size-4" /> Back to website
        </Link>
        {children}
      </main>
    </AuthSessionProvider>
  );
}
