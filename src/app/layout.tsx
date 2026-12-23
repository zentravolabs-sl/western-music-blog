import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { SITE_URL } from "@/lib/utils";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Vinyl & Voltage — Western Music Magazine", template: "%s | Vinyl & Voltage" },
  description: "An independent magazine covering western music: news, releases, culture and history.",
};
export const viewport: Viewport = { themeColor: "#0B0C10" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        {children}
        <Toaster position="bottom-right" toastOptions={{ style: { background: "#14151B", color: "#F5F3F5", border: "1px solid #262833" } }} />
      </body>
    </html>
  );
}
