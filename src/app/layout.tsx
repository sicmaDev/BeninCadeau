import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bénin Cadeau — Offrez du bonheur, célébrez chaque instant !",
  description:
    "Chez Bénin Cadeau, nous transformons vos envies en réalité en vous proposant des cadeaux uniques et originaux pour célébrer les moments marquants de la vie.",
  applicationName: "Bénin Cadeau",
  appleWebApp: {
    capable: true,
    title: "Bénin Cadeau",
    statusBarStyle: "black-translucent",
  },
  icons: {
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0F35",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-background relative">
        {children}
      </body>
    </html>
  );
}
