import type { Metadata } from "next";
import { JetBrains_Mono, Lora, Merriweather, Inter } from "next/font/google";
import "./globals.css";
import Navigation from "./modules/navigation/Navigation";
import { AuthProvider } from "./modules/Providers/Providers";
import Footer from "./modules/footer/Footer";

export const metadata: Metadata = {
  title: "Booktracker",
  description: "Track your book reading progress",
};

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "cyrillic"],
});

const merriweather = Merriweather({
  variable: "--font-merriweather",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${jetbrainsMono.variable} ${lora.variable} ${merriweather.variable} ${inter.variable}`}
    >
      <body>
        <div className="app-layout">
          <Navigation />
          <main className="main-content">
            <AuthProvider>
              {children}
            </AuthProvider>
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
