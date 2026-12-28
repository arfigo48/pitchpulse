import "./globals.css";
import type { Metadata } from "next";

// PWA manifest added
export const metadata: Metadata = {
  manifest: "/manifest.json",
  title: "DITTT VISION — Prediksi Pertandingan Sepakbola",
  description: "Full-stack prediksi sepakbola Eropa & Liga 1 Indonesia berbasis Poisson.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body style={{ background: "#0b0f19", color: "#e5e7eb", fontFamily: "Inter, sans-serif", margin: 0 }}>
        {children}
      </body>
    </html>
  );
}
