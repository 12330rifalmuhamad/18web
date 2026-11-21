import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://delapanbelas.pro"),
  title: "Delapan Belas | delapanbelas.pro — Creative Agency & Photography",
  description:
    "Official website for Delapan Belas (delapanbelas.pro). Photography, Videography, and Creative Direction based in Karawang, Indonesia. We make ideas work.",
  openGraph: {
    title: "Delapan Belas | delapanbelas.pro",
    description: "Capturing Moments, Creating Stories. Photography & Creative Direction Agency.",
    url: "https://delapanbelas.pro",
    siteName: "Delapan Belas Archive",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Delapan Belas Project Logo",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Delapan Belas | delapanbelas.pro",
    description: "Photography, Videography, and Creative Direction based in Karawang.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased scroll-smooth">
      <body className="min-h-full flex flex-col bg-offwhite text-noir-900 dark:bg-noir-950 dark:text-offwhite font-sans selection:bg-forest selection:text-white">
        {children}
      </body>
    </html>
  );
}
