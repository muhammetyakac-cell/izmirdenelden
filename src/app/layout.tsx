import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "izmirdenelden — İzmir'de Elden Sat, Elden Al",
  description: "İzmir'e özel kargosuz, komisyonsuz ücretsiz ilan platformu. El sıkışarak güvenli alışveriş.",
  keywords: "izmir, elden satış, ikinci el, ücretsiz ilan, kargosuz",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider>
          <Navbar />
          <main className="max-w-6xl mx-auto px-4 py-6 page-enter">
            {children}
          </main>
          <footer
            className="text-center text-xs py-8 mt-10 border-t hidden md:block"
            style={{ color: "var(--text-muted)", borderColor: "var(--border)" }}
          >
            <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>izmirdenelden</span>
            {" "}— Kargosuz, komisyonsuz, İzmir'e özel ilan platformu. © 2024
          </footer>
          <BottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}
