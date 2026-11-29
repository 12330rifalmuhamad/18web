import type { Metadata } from "next";
import "./globals.css";
import { getSettings } from "@/lib/store";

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
  icons: {
    icon: [
      { url: "/favicon.ico?v=2" },
      { url: "/icon.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png?v=2", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png?v=2", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=2",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let defaultTheme = "light";
  try {
    const settings = await getSettings();
    if (settings && settings.defaultTheme) {
      defaultTheme = settings.defaultTheme;
    }
  } catch {}

  const isServerDark = defaultTheme === "dark";

  return (
    <html
      lang="id"
      className={`h-full antialiased scroll-smooth ${isServerDark ? "dark" : ""}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var serverDefault = '${defaultTheme}';
                  var stored = localStorage.getItem('delapanbelas-theme');
                  // Abaikan preferensi OS/device (prefers-color-scheme).
                  // Prioritaskan settingan website Delapan Belas:
                  var theme = stored ? stored : serverDefault;
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-offwhite text-noir-900 dark:bg-noir-950 dark:text-offwhite font-sans selection:bg-forest selection:text-white transition-colors duration-300">
        {children}
      </body>
    </html>
  );
}
