import type { Metadata } from "next";
import { THEME_KEY } from "@/lib/theme";
import "./globals.css";

// Runs before anything is drawn, so a saved theme never flashes the other color.
const applySavedTheme = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export const metadata: Metadata = {
  title: "Sojourner: a Bible atlas",
  description: "An interactive map of the Bible's places, journeys and kingdoms.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: applySavedTheme }} /></head>
      <body>{children}</body>
    </html>
  );
}
