import type { Metadata } from "next";
import { AGENCY_CONFIG } from "@/lib/content";
import "../globals.css";
import "../admin-panel.css";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: { default: `${AGENCY_CONFIG.shortName} Admin`, template: `%s · ${AGENCY_CONFIG.shortName} Admin` },
  robots: { index: false, follow: false },
};

export default function PanelRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
