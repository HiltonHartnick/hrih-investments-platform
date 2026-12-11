import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HRIH Marketplace | Membership & Digital Resources",
  description: "Explore HRIH membership, digital resources and business support.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-ZA">
      <body>{children}</body>
    </html>
  );
}
