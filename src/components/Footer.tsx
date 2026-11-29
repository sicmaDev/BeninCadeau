"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Send, Loader2, Check } from "lucide-react";
import { toast } from "sonner";
import { useRouter, type PageName } from "../lib/context";
import { Separator } from "@/app/components/ui/separator";
import InstallAppButton from "./InstallApp";
import PaymentLogos from "./PaymentLogos";
import { Container } from "./site";
import { BlueBackdrop } from "./decor";
import { openCookieSettings } from "./CookieConsent";
import { ADDRESS, CONTACT_EMAIL, PHONE_DISPLAY, whatsappLink } from "./brand";

const SHOP_LINKS: { label: string; page: PageName }[] = [
  { label: "Catalogue", page: "catalogue" },
  { label: "Mon panier", page: "cart" },
  { label: "Suivi de commande", page: "track-order" },
  { label: "Mes commandes", page: "my-orders" },
];

// Pages de contenu (liens classiques, bons pour le référencement)
const MORE_LINKS = [
  { label: "Idées par occasion", href: "/occasions" },
  { label: "Cadeaux d'entreprise", href: "/entreprises" },
  { label: "Blog et conseils", href: "/blog" },
  { label: "Questions fréquentes", href: "/faq" },
];

// Nombre maximum d'occasions affichées, pour garder un pied de page lisible.
const MAX_OCCASIONS = 5;

// Liens des réseaux sociaux : à remplacer par les vraies pages de Bénin Cadeau.
const SOCIALS = [
  {
    label: "Facebook",
    href: "#",
    path: "M14 8.5V6.6c0-.8.2-1.3 1.4-1.3H17V2.2C16.7 2.1 15.7 2 14.5 2 12 2 10.4 3.5 10.4 6.2v2.3H8v3.3h2.4V22H14V11.8h2.7l.4-3.3H14z",
  },
  {
    label: "Instagram",
    href: "#",
    path: "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-9.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z",
  },
  {
    label: "TikTok",
    href: "#",
    path: "M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9a6.3 6.3 0 1 0 5.3 6.2V8.6a8 8 0 0 0 4.4 1.3V6.6a4.5 4.5 0 0 1-4.4-4.6z",
  },
  {
    label: "WhatsApp",
    href: whatsappLink(),
    path: "M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.9 9.9 0 1 1 12 21.8zm8.4-18.3A11.8 11.8 0 0 0 .2 11.9c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.7a11.9 11.9 0 0 0 5.7 1.4 11.9 11.9 0 0 0 8.3-20.2z",
  },
];

function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Merci de saisir une adresse e-mail valide.");
      return;
    }
    setState("sending");
    try {
      // Les inscriptions arrivent à l'équipe par le même canal que le formulaire de contact.
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Abonné newsletter",
          email,
          subject: "Inscription à la newsletter",
          message: `Merci d'inscrire ${email} à la newsletter Bénin Cadeau (nouveautés et offres).`,
        }),
      });
      if (!res.ok) throw new Error();
      setState("done");
      setEmail("");
      toast.success("Merci ! Vous recevrez nos nouveautés et offres.");
    } catch {
      setState("idle");
      toast.error("L'inscription n'a pas abouti. Réessayez dans un instant.");
    }
  };

  return (
    <form onSubmit={submit} className="mt-6">
      <p className="mb-1 text-base font-bold text-sun">Newsletter</p>
      <p className="mb-3 text-[15px] text-primary-foreground/75">Nouveautés et offres, de temps en temps.</p>
      <div className="flex items-center gap-1.5 rounded-full bg-white/10 p-1.5 ring-1 ring-white/15 focus-within:ring-sun">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "done") setState("idle");
          }}
          placeholder="Votre adresse e-mail"
          aria-label="Adresse e-mail pour la newsletter"
          className="h-9 min-w-0 flex-1 bg-transparent px-3 text-[15px] text-white outline-none placeholder:text-white/50"
        />
        <button
          type="submit"
          disabled={state === "sending"}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-sun text-ink transition-transform hover:scale-105 disabled:opacity-60"
          aria-label="S'inscrire à la newsletter"
        >
          {state === "sending" ? <Loader2 className="size-4 animate-spin" /> : state === "done" ? <Check className="size-4" /> : <Send className="size-4" />}
        </button>
      </div>
    </form>
  );
}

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
      <Container className="relative grid gap-10 pb-12 pt-20 sm:grid-cols-2 md:pt-24 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <div className="flex items-center gap-2">
            <img src="/1-19.png" alt="" className="size-12 object-contain" />
            <span className="text-xl font-bold">Bénin Cadeau</span>
          </div>
          <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-primary-foreground/75">
            Cadeaux personnalisés, coffrets et paniers pour toutes les occasions, livrés à Cotonou et partout au Bénin.
          </p>
          <div className="mt-5 flex gap-2">
            {SOCIALS.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="grid size-10 place-items-center rounded-full bg-white/10 transition-all hover:-translate-y-0.5 hover:bg-sun hover:text-ink"
              >
                <svg viewBox="0 0 24 24" className="size-[18px] fill-current" aria-hidden="true">
                  <path d={s.path} />
                </svg>
              </a>
            ))}
          </div>
          <div className="mt-6 max-w-xs">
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
            {MORE_LINKS.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-base font-bold text-sun">Occasions</p>
          <ul className="space-y-2.5">
            {categories.slice(0, MAX_OCCASIONS).map((cat) => (
              <li key={cat.slug}>
                <button onClick={() => navigate("catalogue", { category: cat.slug })} className={linkClass}>
                  {cat.name}
                </button>
              </li>
            ))}
            {categories.length > MAX_OCCASIONS && (
              <li>
                <button onClick={() => navigate("catalogue")} className="text-[15px] font-semibold text-sun hover:underline">
                  Toutes les occasions
                </button>
              </li>
            )}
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
          </ul>
          <Newsletter />
        </div>
      </Container>

      <Separator className="bg-primary-foreground/15" />
      <Container className="flex flex-col items-center justify-between gap-4 py-6 text-[15px] text-primary-foreground/80 lg:flex-row">
        <div className="text-center lg:text-left">
          <p>© {new Date().getFullYear()} Bénin Cadeau, une plateforme SICMA &amp; Associés.</p>
          <p className="mt-1.5 flex flex-wrap justify-center gap-x-5 gap-y-1 lg:justify-start">
            <Link href="/politique-de-confidentialite" className="hover:text-sun">Politique de confidentialité</Link>
            <Link href="/conditions-generales" className="hover:text-sun">Conditions générales</Link>
            <button onClick={openCookieSettings} className="hover:text-sun">Gérer les cookies</button>
          </p>
        </div>
        <div className="flex flex-col items-center gap-2 lg:items-end">
          <p className="flex items-center gap-2">
            Paiement sécurisé via
            <span className="grid h-7 place-items-center rounded-md bg-white px-2">
              <img src="/payments/fedapay.svg" alt="FedaPay" className="h-3.5 w-auto" />
            </span>
          </p>
          <PaymentLogos />
        </div>
      </Container>
    </footer>
  );
}
