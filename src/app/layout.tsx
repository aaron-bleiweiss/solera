import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Solera · Community Operations Briefing",
  description:
    "AI-enabled operating platform prototype for Solera Senior Living",
  openGraph: {
    title: "Solera · Community Operations Briefing",
    description:
      "AI-enabled operating platform prototype for Solera Senior Living",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
