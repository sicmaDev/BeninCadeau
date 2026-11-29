"use client";

import { useEffect, useState } from "react";
import { MapPin, Phone, Mail, MessageCircle } from "lucide-react";
import { useRouter, type PageName } from "../lib/context";
import { Separator } from "@/app/components/ui/separator";
import InstallAppButton from "./InstallApp";
import { Container } from "./site";
import { BlueBackdrop } from "./decor";
import Link from "next/link";
import { openCookieSettings } from "./CookieConsent";
import { ADDRESS, CONTACT_EMAIL, PHONE_DISPLAY, whatsappLink } from "./brand";

const SHOP_LINKS: { label: string; page: PageName }[] = [
  { label: "Catalogue", page: "catalogue" },
  { label: "Mon panier", page: "cart" },
  { label: "Mes commandes", page: "my-orders" },
  { label: "Suivi de commande", page: "track-order" },
];

const INFO_LINKS: { label: string; page: PageName }[] = [
  { label: "À propos", page: "about" },
  { label: "Contact", page: "contact" },
  { label: "Mon compte", page: "account" },
];

export default function Footer() {
  const { navigate } = useRouter();
  const [categories, setCategories] = useState<{ name: string; slug: string }[]>([]);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => (r.ok ? r.json() : { categories: [] }))
      .then((d) => setCategories(d.categories || []))
      .catch(() => {});
  }, []);

  const linkClass = "text-[15px] text-primary-foreground/75 transition-colors hover:text-sun";

  return (
    <footer className="relative isolate overflow-hidden pb-20 text-primary-foreground lg:pb-0">
      <BlueBackdrop edge="top" />
      <Container className="relative grid gap-10 pb-12 pt-20 md:pt-24 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <div className="flex items-center gap-2">
            <img src="/1-19.png" alt="" className="size-12 object-contain" />
            <span className="text-xl font-bold">Bénin Cadeau</span>
          </div>
          <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-primary-foreground/75">
            Cadeaux personnalisés, coffrets et paniers pour toutes les occasions, livrés à Cotonou et partout au Bénin.
          </p>
          <div className="mt-5 max-w-xs">
            <InstallAppButton variant="card" />
          </div>
        </div>

        <div>
          <p className="mb-4 text-base font-bold text-sun">Boutique</p>
          <ul className="space-y-2.5">
            {SHOP_LINKS.map(({ label, page }) => (
              <li key={page}>
                <button onClick={() => navigate(page)} className={linkClass}>{label}</button>
              </li>
            ))}
            {INFO_LINKS.map(({ label, page }) => (
              <li key={page}>
                <button onClick={() => navigate(page)} className={linkClass}>{label}</button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-base font-bold text-sun">Occasions</p>
          <ul className="space-y-2.5">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <button onClick={() => navigate("catalogue", { category: cat.slug })} className={linkClass}>
                  {cat.name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-base font-bold text-sun">Contact</p>
          <ul className="space-y-3 text-[15px] text-primary-foreground/75">
            <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-sun" /> {ADDRESS}</li>
            <li>
              <a href="tel:+2290163904000" className="flex gap-2.5 hover:text-sun"><Phone className="mt-0.5 size-4 shrink-0 text-sun" /> {PHONE_DISPLAY}</a>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="flex gap-2.5 hover:text-sun"><Mail className="mt-0.5 size-4 shrink-0 text-sun" /> {CONTACT_EMAIL}</a>
            </li>
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex gap-2.5 hover:text-sun">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-sun" /> Écrire sur WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </Container>

      <Separator className="bg-primary-foreground/15" />
      <Container className="flex flex-col items-center justify-between gap-2 py-5 text-sm text-primary-foreground/65 sm:flex-row">
        <div className="text-center sm:text-left">
          <p>© {new Date().getFullYear()} Bénin Cadeau, une plateforme SICMA &amp; Associés. Tous droits réservés.</p>
          <p className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs sm:justify-start">
            <Link href="/politique-de-confidentialite" className="hover:text-sun">Politique de confidentialité</Link>
            <Link href="/conditions-generales" className="hover:text-sun">Conditions générales</Link>
            <button onClick={openCookieSettings} className="hover:text-sun">Gérer les cookies</button>
          </p>
        </div>
        <p className="text-center sm:text-right">
          Paiement sécurisé via FedaPay · MTN MoMo · Moov Money · Carte bancaire
          <span className="block text-xs text-primary-foreground/45">
            Illustrations par{" "}
            <a href="https://storyset.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-sun">Storyset</a>
          </span>
        </p>
      </Container>
    </footer>
  );
}
