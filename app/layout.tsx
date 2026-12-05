import type { Metadata, Viewport } from "next";
import { Noto_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import PageTransition from "./components/PageTransition";
import { FrontendConfigProvider } from "./context/FrontendConfigContext";
import { ThemeProvider } from "./context/ThemeContext";
import { HeadingFontProvider } from "./context/HeadingFontContext";
import { RoleProvider } from "./context/RoleContext";
import { SystemMessageProvider } from "./context/SystemMessageContext";
import { ChangeNoteProvider } from "./context/ChangeNoteContext";
import { ChangeNotePopup } from "./components/ChangeNotePopup";
import { ExperimentalFeaturesProvider } from "./context/ExperimentalFeaturesContext";
import { Toaster } from "@/components/ui/sonner";

// Optimize font loading
const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: 'swap', // Add font-display: swap for better performance
  preload: true,
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: 'swap',
  preload: true,
});

export const metadata: Metadata = {
  title: "Igazoláskezelő - Szent László Gimnázium",
  description: "Iskola-szintű igazoláskezelő rendszer a Szent László Gimnázium számára.",
  icons: {
    icon: "/icon.png",
    apple: "/icons/igazolas-180.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hu" suppressHydrationWarning>
      <head>
        <meta name="google-site-verification" content="o8RQPMh2yTLjsRTpZXKsEM11cLnCFbTZVpuY_QDYWAQ" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('theme');
                  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const isDark = theme === 'dark' || (!theme && prefersDark);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
        <script defer src="https://node.szlg.info/__szlg/motd.js"></script> 
      </head>
      <body
        className={`${notoSans.variable} ${playfair.variable} antialiased`}
      >
        <FrontendConfigProvider>
          <ThemeProvider>
            <HeadingFontProvider>
              <ExperimentalFeaturesProvider>
                <RoleProvider>
                  <SystemMessageProvider>
                    <ChangeNoteProvider>
                      <PageTransition>{children}</PageTransition>
                      <ChangeNotePopup />
                      <Toaster position="top-right" />
                    </ChangeNoteProvider>
                  </SystemMessageProvider>
                </RoleProvider>
              </ExperimentalFeaturesProvider>
            </HeadingFontProvider>
          </ThemeProvider>
        </FrontendConfigProvider>
      </body>
    </html>
  );
}
