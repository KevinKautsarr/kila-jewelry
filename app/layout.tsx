import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import Providers from "@/src/components/Providers";
import AnnouncementBar from "@/src/components/AnnouncementBar";
import Navbar from "@/src/components/Navbar";
import Footer from "@/src/components/Footer";
import CartDrawer from "@/src/components/CartDrawer";
import FloatingWhatsAppButton from "@/src/components/FloatingWhatsAppButton";
import "./globals.css";

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair-display",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kilajewelry.vercel.app"),
  title: {
    default: "KILA | Perhiasan Minimalis Mewah",
    template: "%s | KILA",
  },
  description:
    "KILA adalah butik perhiasan minimalis dengan tema gelap yang mewah — kalung, cincin, anting, dan gelang yang dirancang untuk bertahan lebih lama dari tren.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "KILA",
    title: "KILA | Perhiasan Minimalis Mewah",
    description:
      "Butik perhiasan minimalis dengan tema gelap yang mewah — kalung, cincin, anting, dan gelang yang senyap namun berkesan.",
    url: "https://kilajewelry.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "KILA | Perhiasan Minimalis Mewah",
    description:
      "Butik perhiasan minimalis dengan tema gelap yang mewah — kalung, cincin, anting, dan gelang yang senyap namun berkesan.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${playfairDisplay.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:border focus:border-accent focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
        >
          Lewati ke konten
        </a>
        <Providers>
          <AnnouncementBar />
          <Navbar />
          <main id="konten" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            {children}
          </main>
          <Footer />
          <CartDrawer />
          <FloatingWhatsAppButton />
        </Providers>
      </body>
    </html>
  );
}
