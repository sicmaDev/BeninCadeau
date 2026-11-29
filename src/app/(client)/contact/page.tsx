"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  PenLine,
  Phone,
  Send,
  ShoppingBag,
  Sparkles,
  User,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/lib/context";
import { ADDRESS, CONTACT_EMAIL, PHONE_DISPLAY, WHATSAPP_NUMBER, whatsappLink } from "@/components/brand";
import { Container, PageHeader, SectionHeader } from "@/components/site";
import { FlowLines, Star } from "@/components/decor";
import { Reveal, Tilt } from "@/components/motion";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/app/components/ui/accordion";
import { cn } from "@/app/components/ui/utils";

const BASE_SUBJECT = "Message du formulaire de Contact Client";

const CHANNELS = [
  { icon: Phone, title: "Téléphone", content: PHONE_DISPLAY, href: `tel:+${WHATSAPP_NUMBER}`, tone: "bg-primary text-primary-foreground" },
  { icon: Mail, title: "E-mail", content: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, tone: "bg-sun text-ink" },
  { icon: MapPin, title: "Adresse", content: ADDRESS, tone: "bg-secondary text-primary" },
  { icon: Clock, title: "Horaires", content: "Du lundi au samedi, de 8h à 20h", tone: "bg-ink text-white" },
];

const TOPICS = [
  { icon: ShoppingBag, label: "Commande" },
  { icon: PenLine, label: "Personnalisation" },
  { icon: Building2, label: "Entreprise" },
  { icon: HelpCircle, label: "Autre" },
];

const FAQ = [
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

              <a
                href={whatsappLink("Bonjour Bénin Cadeau, j'aimerais avoir des informations sur vos offres et services.")}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute left-0 top-[14%] flex animate-float items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 shadow-xl transition-transform hover:scale-105"
              >
                <span className="grid size-9 place-items-center rounded-full bg-sun text-ink"><Zap className="size-4" /></span>
                <span>
                  <span className="block text-sm font-semibold">Réponse rapide</span>
                  <span className="block text-xs text-muted-foreground">sur WhatsApp</span>
                </span>
              </a>
              <div className="absolute bottom-[4%] right-0 flex animate-float-slow items-center gap-2.5 rounded-xl bg-card px-3.5 py-2.5 shadow-xl">
                <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><Clock className="size-4" /></span>
                <span>
                  <span className="block text-sm font-semibold">Lun. – Sam.</span>
                  <span className="block text-xs text-muted-foreground">de 8h à 20h</span>
                </span>
              </div>
            </Reveal>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {CHANNELS.map(({ icon: Icon, title, content, href, tone }, i) => {
                const inner = (
                  <>
                    <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl shadow-md transition-transform group-hover:scale-110 group-hover:-rotate-6", tone)}>
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-medium text-muted-foreground">{title}</span>
                      <span className="mt-0.5 block break-words text-sm font-semibold text-foreground group-hover:text-primary">{content}</span>
                    </span>
                  </>
                );
                const cls = "group flex h-full items-start gap-3 rounded-2xl border bg-card p-4 shadow-sm transition-shadow hover:border-primary/40 hover:shadow-lg";
                return (
                  <Reveal key={title} index={i}>
                    <Tilt>
                      {href ? (
                        <a href={href} className={cls}>{inner}</a>
                      ) : (
                        <div className={cls}>{inner}</div>
                      )}
                    </Tilt>
                  </Reveal>
                );
              })}
            </div>

            <Reveal index={2} className="mt-3">
              <a
                href={whatsappLink("Bonjour Bénin Cadeau, j'aimerais avoir des informations sur vos offres et services.")}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative isolate flex items-center gap-4 overflow-hidden rounded-2xl bg-primary p-4 text-primary-foreground shadow-lg transition-shadow hover:shadow-xl sm:p-5"
              >
                <FlowLines className="-z-10" />
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-sun text-ink shadow-md">
                  <MessageCircle className="size-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">Le plus rapide : WhatsApp</span>
                  <span className="block text-sm text-primary-foreground/75">Commande, conseil ou suivi, écrivez-nous directement.</span>
                </span>
                <ArrowRight className="size-5 shrink-0 text-sun transition-transform group-hover:translate-x-1" />
              </a>
            </Reveal>
          </div>

          {/* Droite : formulaire */}
          <Reveal index={1}>
            <div className="relative">
              <div aria-hidden="true" className="absolute -right-3 -top-3 -z-10 hidden size-full rounded-3xl bg-sun md:block" />
              <div className="overflow-hidden rounded-3xl border bg-card shadow-2xl">
                <div className="relative isolate overflow-hidden bg-primary px-6 py-6 text-primary-foreground md:px-8">
                  <FlowLines className="-z-10" />
                  <div className="absolute -right-16 -top-16 -z-10 size-48 rounded-full bg-sun/25 blur-2xl" />
                  <div className="flex items-center gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-sun text-ink shadow-md">
                      <Send className="size-6" />
                    </span>
                    <div>
                      <h2 className="text-xl font-bold">Envoyer un message</h2>
                      <p className="text-sm text-primary-foreground/75">Nous vous répondons par e-mail dans les meilleurs délais.</p>
                    </div>
                  </div>
                </div>

                {sent ? (
                  <div className="flex flex-col items-center px-6 py-10 text-center md:px-10">
                    <div className="relative w-full max-w-xs">
                      <div className="absolute inset-[8%] rounded-[46%_54%_42%_58%/52%_44%_56%_48%] bg-secondary" />
                      <img src="/illustrations/send-gift.svg" alt="" aria-hidden="true" className="relative mx-auto w-full animate-pop" />
                    </div>
                    <span className="-mt-4 grid size-14 animate-pop place-items-center rounded-full bg-sun text-ink shadow-lg ring-8 ring-card">
                      <CheckCircle2 className="size-7" />
                    </span>
                    <h3 className="mt-4 text-2xl font-extrabold tracking-tight">Message envoyé !</h3>
                    <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                      Merci pour votre message. Un membre de l&apos;équipe Bénin Cadeau reviendra vers vous très rapidement.
                    </p>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <Button variant="sun" size="lg" onClick={() => navigate("catalogue")}>
                        Voir le catalogue <ArrowRight />
                      </Button>
                      <Button variant="outline" size="lg" onClick={resetForm}>
                        Nouveau message
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-6 py-6 md:px-8 md:py-8">
                    {error && (
                      <Alert variant="destructive">
                        <AlertCircle />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <div className="grid gap-2">
                      <Label>Votre demande concerne…</Label>
                      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sujet du message">
                        {TOPICS.map(({ icon: Icon, label }) => {
                          const active = topic === label;
                          return (
                            <button
                              key={label}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setTopic(active ? null : label)}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-all",
                                active
                                  ? "border-primary bg-primary text-primary-foreground shadow-md"
                                  : "bg-background text-foreground hover:border-primary/50 hover:bg-secondary"
                              )}
                            >
                              <Icon className={cn("size-4", active ? "text-sun" : "text-primary")} />
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor="contact-name">
                          Nom complet <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary" />
                          <Input
                            id="contact-name"
                            required
                            autoComplete="name"
                            value={form.name}
                            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                            placeholder="Kossi Adjovi"
                            className="h-11 rounded-xl bg-muted/40 pl-9"
                          />
                        </div>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="contact-email">
                          Adresse e-mail <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-primary" />
                          <Input
                            id="contact-email"
                            required
                            type="email"
                            autoComplete="email"
                            value={form.email}
                            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                            placeholder="kossi@exemple.bj"
                            className="h-11 rounded-xl bg-muted/40 pl-9"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="contact-message">
                        Votre message <span className="text-destructive">*</span>
                      </Label>
                      <div className="relative">
                        <PenLine className="pointer-events-none absolute left-3 top-3 size-4 text-primary" />
                        <Textarea
                          id="contact-message"
                          required
                          rows={7}
                          value={form.message}
                          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                          placeholder="Décrivez votre besoin (commande personnalisée, livraison spéciale, devis d'entreprise...)"
                          className="min-h-44 resize-none rounded-xl bg-muted/40 pl-9"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-muted-foreground">
                        <span className="text-destructive">*</span> Champs obligatoires
                      </p>
                      <Button type="submit" variant="sun" size="xl" disabled={loading} className="w-full rounded-full px-8 shadow-lg sm:w-fit">
                        {loading ? <Loader2 className="animate-spin" /> : <Send />}
                        {loading ? "Envoi en cours..." : "Envoyer le message"}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </Reveal>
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
          </div>
        </Container>
      </section>

      {/* CTA */}
      <Container className="py-12 md:py-16">
        <Reveal>
          <div className="relative isolate grid items-center gap-8 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground md:p-12 lg:grid-cols-[1fr_300px]">
            <FlowLines className="-z-10" />
            <div className="absolute -right-24 -top-24 -z-10 size-80 rounded-full bg-sun/20 blur-3xl" />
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
