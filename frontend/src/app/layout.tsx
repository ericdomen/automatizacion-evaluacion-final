import type { Metadata } from "next";
import Nav from "@/components/Nav";
import PostHogProvider from "@/components/PostHogProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "PixelHub Arcade",
  description: "Minijuegos HTML5 con leaderboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <PostHogProvider>
          <Nav />
          <main>{children}</main>
        </PostHogProvider>
      </body>
    </html>
  );
}
