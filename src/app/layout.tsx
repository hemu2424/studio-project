import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const editorial = localFont({
  src: "../../public/fonts/cormorant-garamond-latin.woff2",
  variable: "--font-editorial",
  display: "swap",
  weight: "300 700",
});
const sans = localFont({
  src: "../../public/fonts/manrope-latin.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "200 800",
});

export const metadata: Metadata = {
  title: "Photography & Film Studio",
  description: "Photography and films, made with care.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${editorial.variable} ${sans.variable}`}>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
