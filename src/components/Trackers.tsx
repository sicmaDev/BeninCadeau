"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { CONSENT_EVENT, getConsent, type Consent } from "./CookieConsent";

// Outils de mesure, chargés uniquement après accord du visiteur et si leur identifiant
// est renseigné dans l'environnement (.env). Sans identifiant, rien n'est chargé.
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || "";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "";
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";

// Les identifiants ne contiennent que lettres, chiffres et tirets : rien d'autre n'est injecté.
const safe = (id: string) => (/^[A-Z0-9-]{4,30}$/i.test(id) ? id : "");

export default function Trackers() {
  const [consent, setConsent] = useState<Consent | null>(null);

  useEffect(() => {
    const read = () => setConsent(getConsent());
    read();
    window.addEventListener(CONSENT_EVENT, read);
    return () => window.removeEventListener(CONSENT_EVENT, read);
  }, []);

  const ga = consent?.analytics ? safe(GA4_ID) : "";
  const gtm = consent?.analytics ? safe(GTM_ID) : "";
  const pixel = consent?.marketing ? safe(PIXEL_ID) : "";

  return (
    <>
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {gtm && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      )}
      {pixel && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
