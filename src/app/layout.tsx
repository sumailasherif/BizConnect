import type { Metadata, Viewport } from "next";
import Script from "next/script";

export const metadata: Metadata = {
  title: {
    default: "BizConnect Mauritius",
    template: "%s — BizConnect Mauritius",
  },
  description:
    "Endless possibilities for business. Discover verified Mauritian SMEs or open your own shop in 2 minutes.",
  // Installable app (PWA): same manifest and icons as the HTML screens.
  manifest: "/manifest.webmanifest?v=4",
  icons: {
    icon: [
      { url: "/icons/icon.svg?v=4", type: "image/svg+xml" },
      { url: "/icons/favicon-32.png?v=4", sizes: "32x32", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png?v=4",
  },
  appleWebApp: { capable: true, title: "BizConnect", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f0e6" },
    { media: "(prefers-color-scheme: dark)", color: "#10120e" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="text-scale" content="scale" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var _t=localStorage.getItem("bazar-theme"),_p=localStorage.getItem("bazar-palette"),_d=document.documentElement;if(_t==="dark"||_t==="light"){_d.setAttribute("data-theme",_t);if((_p==="lime"&&_t==="light")||(_p==="contrast"&&_t==="dark"))_d.setAttribute("data-palette",_p);}if(localStorage.getItem("bazar-motion")==="reduce")_d.setAttribute("data-motion","reduce");}catch(e){}`,
          }}
        />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/brand.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/app.css" />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Script src="/i18n.js" strategy="lazyOnload" />
        <Script src="/edit-text.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
