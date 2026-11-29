import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sojourner: a Bible atlas",
  description: "An interactive map of the Bible's places, journeys and kingdoms.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
