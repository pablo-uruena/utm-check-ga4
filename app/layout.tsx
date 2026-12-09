import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://utm.analyticsmaniac.com";
const TITLE = "UTM Check · GA4 — UTM builder with GA4 channel validation";
const DESCRIPTION =
  "Build campaign URLs and see, before launch, which GA4 default channel group they will land in. Catch Unassigned traffic early.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "UTM Check · GA4", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
