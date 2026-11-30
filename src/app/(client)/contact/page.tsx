"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShoppingBag,
  Sparkles,
  Zap,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { useRouter } from "@/lib/context";
import { ADDRESS, CONTACT_EMAIL, PHONE_DISPLAY, WHATSAPP_NUMBER } from "@/components/brand";
import { Container, PageHeader, SectionHeader } from "@/components/site";
import { FlowLines, Star } from "@/components/decor";
import { Reveal, Tilt } from "@/components/motion";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/app/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";

const BASE_SUBJECT = "Message du formulaire de Contact Client";

const CHANNELS: { icon: typeof Phone; title: string; content: string; href?: string }[] = [
  { icon: Phone, title: "Téléphone", content: PHONE_DISPLAY, href: `tel:+${WHATSAPP_NUMBER}` },
  { icon: Mail, title: "E-mail", content: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  { icon: MapPin, title: "Adresse", content: ADDRESS },
  { icon: Clock, title: "Horaires", content: "Du lundi au samedi, de 8h à 20h" },
];

const TOPICS = ["Commande", "Personnalisation", "Entreprise", "Autre"];

const DEFAULT_FAQ = [
  {
    q: "Quels sont les délais de livraison ?",
    a: "Nous livrons en 24h à Cotonou et sous 48h dans le reste du Bénin. Les frais dépendent de la zone de livraison choisie lors de la commande.",
  },
  {
    q: "Quels moyens de paiement acceptez-vous ?",
    a: "Le paiement est sécurisé par FedaPay : MTN Mobile Money, Moov Money ou carte bancaire.",
  },
  {
    q: "Comment personnaliser un cadeau ?",
    a: "Sur les produits personnalisables, indiquez votre texte (prénom, date, message) au moment d'ajouter le produit au panier. Nous pouvons vous envoyer un aperçu sur WhatsApp si besoin.",
  },
  {
    q: "Comment suivre ma commande ?",
    a: "Rendez-vous sur la page « Suivre ma commande » et saisissez votre numéro de commande (format BC-OR…), indiqué dans votre e-mail de confirmation.",
  },
];

export default function ContactPage() {
  // Questions gérées dans l'admin (les 5 premières) ; textes par défaut si la FAQ est vide
  const [FAQ, setFaq] = useState(DEFAULT_FAQ);
  useEffect(() => {
    fetch("/api/faq")
      .then((r) => r.json())
      .then((d: { faqs?: { question: string; answer: string }[] }) => {
        if (d.faqs?.length) setFaq(d.faqs.slice(0, 5).map((f) => ({ q: f.question, a: f.answer })));
      })
      .catch(() => {});
  }, []);
  const { navigate } = useRouter();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [topic, setTopic] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          message: form.message,
          subject: topic ? `${BASE_SUBJECT} — ${topic}` : BASE_SUBJECT,
        }),
      });

      if (res.ok) {
        setSent(true);
        toast.success("Votre message a été envoyé avec succès !");
      } else {
        const data = await res.json();
        setError(data.error || "Impossible d'envoyer le message.");
        toast.error(data.error || "Impossible d'envoyer le message.");
      }
    } catch {
      setError("Erreur réseau lors de l'envoi.");
      toast.error("Erreur réseau lors de l'envoi.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({ name: "", email: "", message: "" });
    setTopic(null);
    setSent(false);
  };

  return (
    <>
      <PageHeader
        art="contact-us"
        crumbs={[{ label: "Contact" }]}
        title="Contactez-nous"
        description="Une question sur un produit, une commande sur mesure ou un devis d'entreprise ? Notre équipe vous répond rapidement."
      />

      {/* Coordonnées + formulaire */}
      <section className="relative overflow-hidden py-10 md:py-16">
        <svg viewBox="0 0 1440 700" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
          <path d="M-20 560 C 260 420, 520 680, 820 520 S 1300 300, 1460 420" fill="none" strokeWidth="2" className="stroke-sun/40" />
          <path d="M-20 140 C 240 60, 520 240, 780 140 S 1220 20, 1460 100" fill="none" strokeWidth="1.5" strokeDasharray="6 10" className="stroke-primary/15" />
        </svg>

        <Container className="relative grid items-start gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
          {/* Gauche : composition illustrée et canaux */}
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5" /> On est là pour vous
              </span>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Parlons de votre{" "}
                <span className="relative whitespace-nowrap text-primary">
                  prochain cadeau
                  <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true" className="absolute -bottom-2 left-0 h-3 w-full">
                    <path d="M4 14 C 80 4, 200 2, 296 10" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-sun" />
                  </svg>
                </span>
              </h2>
              <p className="mt-5 max-w-lg text-muted-foreground">
                Commande, conseil, personnalisation ou devis : choisissez le canal qui vous arrange, nous vous répondons pendant nos horaires d&apos;ouverture.
              </p>
            </Reveal>

            <Reveal index={1} className="relative mx-auto mt-6 h-[300px] w-full max-w-[460px] sm:h-[360px]">
              <div className="absolute inset-x-[8%] inset-y-[6%] rounded-[46%_54%_42%_58%/52%_44%_56%_48%] bg-secondary" />
              <div className="absolute right-[8%] top-[2%] size-20 rounded-full bg-sun/70" />
              <div className="absolute bottom-[6%] left-[8%] size-12 rounded-full bg-primary/15" />
              <img src="/illustrations/mobile-login.svg" alt="Une personne qui écrit à Bénin Cadeau depuis son téléphone" className="absolute inset-0 m-auto w-[86%]" />
              <Star className="absolute left-[4%] top-[10%] size-6 text-sun" />
              <Star className="absolute bottom-[20%] right-[2%] size-4 text-primary/40" />

              <div className="absolute left-0 top-[14%] flex animate-float items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 shadow-xl">
                <span className="grid size-9 place-items-center rounded-full bg-sun text-ink"><Zap className="size-4" /></span>
                <span>
                  <span className="block text-sm font-semibold">Réponse rapide</span>
                  <span className="block text-xs text-muted-foreground">par e-mail ou téléphone</span>
                </span>
              </div>
              <div className="absolute bottom-[4%] right-0 flex animate-float-slow items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 shadow-xl">
                <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><Clock className="size-4" /></span>
                <span>
                  <span className="block text-sm font-semibold">Lun. – Sam.</span>
                  <span className="block text-xs text-muted-foreground">de 8h à 20h</span>
                </span>
              </div>
            </Reveal>

          </div>

          {/* Droite : formulaire */}
          <Reveal index={1} className="lg:sticky lg:top-[124px]">
            <div className="rounded-2xl border bg-card p-6 shadow-lg md:p-8">
              {sent ? (
                <div className="flex flex-col items-center py-6 text-center">
                  <img src="/illustrations/send-gift.svg" alt="" aria-hidden="true" className="w-56 animate-pop" />
                  <h3 className="mt-2 flex items-center gap-2 text-xl font-bold">
                    <CheckCircle2 className="size-6 text-emerald-600" /> Message envoyé
                  </h3>
                  <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                    Merci ! Un membre de l&apos;équipe Bénin Cadeau vous répond très rapidement par e-mail.
                  </p>
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button onClick={() => navigate("catalogue")}>
                      Voir le catalogue <ArrowRight />
                    </Button>
                    <Button variant="outline" onClick={resetForm}>
                      Nouveau message
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div>
                    <h2 className="text-xl font-bold">Écrivez-nous</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Réponse par e-mail dans les meilleurs délais.</p>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="contact-name">Nom complet</Label>
                      <Input
                        id="contact-name"
                        required
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Kossi Adjovi"
                        className="h-11"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="contact-email">Adresse e-mail</Label>
                      <Input
                        id="contact-email"
                        required
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="kossi@exemple.bj"
                        className="h-11"
                      />
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="contact-topic">Sujet</Label>
                    <Select value={topic ?? undefined} onValueChange={setTopic}>
                      <SelectTrigger id="contact-topic" className="h-11 w-full">
                        <SelectValue placeholder="Choisissez un sujet (facultatif)" />
                      </SelectTrigger>
                      <SelectContent>
                        {TOPICS.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      required
                      rows={6}
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                      placeholder="Décrivez votre besoin : commande, personnalisation, devis d'entreprise…"
                      className="resize-none"
                    />
                  </div>

                  <Button type="submit" size="xl" disabled={loading} className="w-full">
                    {loading ? <Loader2 className="animate-spin" /> : <Send />}
                    {loading ? "Envoi en cours…" : "Envoyer le message"}
                  </Button>
                </form>
              )}
            </div>
          </Reveal>
        </Container>

        {/* Coordonnées : 2 colonnes, 2 lignes, en étiquettes cadeau */}
        <Container className="relative mt-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:gap-6">
            {CHANNELS.map(({ icon: Icon, title, content, href }, i) => {
              const body = (
                <>
                  <span
                    className="relative grid w-20 shrink-0 place-items-center self-stretch bg-primary text-sun sm:w-24"
                  >
                    <Icon className="size-7 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-12" />
                    {/* Œillet de l'étiquette */}
                    <span className="absolute left-2 top-2 size-2.5 rounded-full bg-background/80" />
                  </span>
                  {/* Pointillés de découpe */}
                  <span className="w-0 self-stretch border-l-2 border-dashed border-border" />
                  <span className="min-w-0 flex-1 px-5 py-5">
                    <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</span>
                    <span className="mt-1 block break-words text-base font-bold text-foreground group-hover:text-primary">{content}</span>
                  </span>
                </>
              );
              const cls = "group flex h-full overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-xl";
              return (
                <Reveal key={title} index={i}>
                  <Tilt>
                    {href ? (
                      <a href={href} className={cls}>{body}</a>
                    ) : (
                      <div className={cls}>{body}</div>
                    )}
                  </Tilt>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="relative overflow-hidden border-y bg-secondary/50 py-12 md:py-16">
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
          <path d="M-20 320 C 300 200, 600 400, 900 280 S 1300 140, 1460 220" fill="none" strokeWidth="2" className="stroke-sun/50" />
        </svg>
        <Container className="relative grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal className="relative mx-auto hidden h-[340px] w-full max-w-[420px] md:block">
            <div className="absolute inset-[6%] rounded-[54%_46%_58%_42%/48%_56%_44%_52%] bg-card shadow-sm" />
            <div className="absolute left-[6%] top-[4%] size-16 rounded-full bg-sun/70" />
            <img src="/illustrations/checking-boxes.svg" alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 m-auto w-[88%]" />
            <Star className="absolute right-[6%] top-[12%] size-5 text-primary/40" />
            <div className="absolute bottom-[6%] left-0 flex animate-float items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 shadow-xl">
              <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><HelpCircle className="size-4" /></span>
              <span>
                <span className="block text-sm font-semibold">{FAQ.length} réponses</span>
                <span className="block text-xs text-muted-foreground">aux questions fréquentes</span>
              </span>
            </div>
          </Reveal>

          <div>
            <SectionHeader title="Questions fréquentes" description="Les réponses aux questions que l'on nous pose le plus souvent." />
            <Accordion type="single" collapsible defaultValue="faq-0" className="flex flex-col gap-3">
              {FAQ.map(({ q, a }, i) => (
                <Reveal key={q} index={i}>
                  <AccordionItem
                    value={`faq-${i}`}
                    className="rounded-2xl border bg-card px-4 shadow-sm transition-shadow last:border-b data-[state=open]:border-primary/40 data-[state=open]:shadow-lg md:px-5"
                  >
                    <AccordionTrigger className="items-center gap-3 text-base hover:no-underline">
                      <span className="flex items-center gap-3">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sun text-sm font-extrabold text-ink">
                          {i + 1}
                        </span>
                        {q}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pl-11 text-muted-foreground">{a}</AccordionContent>
                  </AccordionItem>
                </Reveal>
              ))}
            </Accordion>
            <Button variant="ghost" className="mt-4" asChild>
              <Link href="/faq">Toutes les questions <ArrowRight /></Link>
            </Button>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <Container className="py-12 md:py-16">
        <Reveal>
          <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground md:p-12 lg:grid-cols-[1fr_300px]">
            <FlowLines className="-z-10" />
            <div className="absolute -right-24 -top-24 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,rgb(247_190_20/0.2)_35%,transparent)]" />
            <div>
              <h2 className="text-2xl font-extrabold md:text-4xl">
                Une commande à <span className="text-sun">suivre</span> ?
              </h2>
              <p className="mt-3 max-w-xl text-primary-foreground/80 md:text-lg">
                Saisissez votre numéro de commande pour voir où en est votre cadeau, ou parcourez le catalogue pour une nouvelle idée.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button variant="sun" size="xl" onClick={() => navigate("track-order")}>
                  Suivre ma commande <ArrowRight />
                </Button>
                <Button
                  variant="outline"
                  size="xl"
                  className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  onClick={() => navigate("catalogue")}
                >
                  <ShoppingBag /> Voir le catalogue
                </Button>
              </div>
              <p className="mt-6 flex items-center gap-2 text-sm text-primary-foreground/70">
                <MapPin className="size-4 text-sun" /> {ADDRESS}
              </p>
            </div>
            <img src="/illustrations/free-shipping.svg" alt="" aria-hidden="true" loading="lazy" className="mx-auto hidden w-full max-w-xs drop-shadow-2xl lg:block" />
          </div>
        </Reveal>
      </Container>
    </>
  );
}
