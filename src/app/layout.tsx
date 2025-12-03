import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Humalitix Construction Tracker",
  description: "Track civil construction projects real-time",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
