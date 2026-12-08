import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.hrihinvestments.net.za"),
  title: {
    default: "HRIH Investments | Business Consulting & Bookkeeping",
    template: "%s | HRIH Investments",
  },
  description:
    "Practical management consulting, bookkeeping, financial management support and business administration for SMEs in Swellendam, the Overberg and the Western Cape.",
  openGraph: {
    type: "website",
    siteName: "HRIH Investments",
    title: "HRIH Investments | Business Consulting & Bookkeeping",
    description:
      "Build a better-managed business with practical consulting, bookkeeping and financial administration support.",
    url: "https://www.hrihinvestments.net.za/business-consulting",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-ZA">
      <body>{children}</body>
    </html>
  );
}
