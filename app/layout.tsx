import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "UTM Check · GA4 — UTM builder with GA4 channel validation",
  description:
    "Build campaign URLs and see, before launch, which GA4 default channel group they will land in. Catch Unassigned traffic early.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
