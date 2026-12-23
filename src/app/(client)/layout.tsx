"use client";

import { AppProvider } from "@/lib/context";
import { WishlistProvider } from "@/lib/wishlist";
import { FestiveThemeProvider } from "@/lib/festive-theme";
import { ChristmasSnowfall } from "@/components/ChristmasEffects";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import WhatsAppButton from "@/components/WhatsAppButton";
import NavigationLoader from "@/components/NavigationLoader";
import { PwaRegister, FloatingInstall } from "@/components/InstallApp";
import { PageBackdrop } from "@/components/decor";
import CookieConsent from "@/components/CookieConsent";
import Trackers from "@/components/Trackers";
import { Toaster } from "sonner";
import { Suspense } from "react";
import { usePathname } from "next/navigation";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/connexion";

  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-background">
        <img src="/1-19.png" alt="Chargement" className="size-14 animate-pulse object-contain" />
      </div>
    }>
      <AppProvider>
        <WishlistProvider>
        <FestiveThemeProvider>
        <PwaRegister />
        <NavigationLoader />
        <ChristmasSnowfall />
        <div className="relative isolate flex min-h-screen flex-col bg-background font-body text-foreground">
          <PageBackdrop />
          {!isLoginPage && <Navbar />}
          <main className="flex-1">
            {children}
          </main>
          {!isLoginPage && <Footer />}
          {!isLoginPage && <MobileBottomNav />}
          {!isLoginPage && <WhatsAppButton />}
          <FloatingInstall />
          <CookieConsent />
          <Trackers />
          <Toaster
            visibleToasts={1}
            position="top-center"
            toastOptions={{
              classNames: {
                toast: "!rounded-xl !border-border !bg-card !font-body !text-foreground !shadow-lg",
                title: "!font-semibold",
                description: "!text-muted-foreground",
                actionButton: "!rounded-md !bg-primary !px-3 !py-2 !text-xs !font-semibold !text-primary-foreground",
                cancelButton: "!rounded-md !bg-muted !text-foreground",
              },
            }}
          />
        </div>
        </FestiveThemeProvider>
        </WishlistProvider>
      </AppProvider>
    </Suspense>
  );
}
