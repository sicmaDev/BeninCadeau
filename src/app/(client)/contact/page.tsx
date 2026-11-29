"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/lib/context";
import { ADDRESS, CONTACT_EMAIL, PHONE_DISPLAY, WHATSAPP_NUMBER, whatsappLink } from "@/components/brand";
import { Container, PageHeader, SectionHeader } from "@/components/site";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/app/components/ui/accordion";

const CHANNELS = [
  { icon: Phone, title: "Téléphone", content: PHONE_DISPLAY, href: `tel:+${WHATSAPP_NUMBER}` },
  { icon: Mail, title: "E-mail", content: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  { icon: MapPin, title: "Adresse", content: ADDRESS },
  { icon: Clock, title: "Horaires", content: "Du lundi au samedi, de 8h à 20h" },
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
          subject: "Message du formulaire de Contact Client",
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

  return (
    <>
      <PageHeader
        art="contact-us"
        crumbs={[{ label: "Contact" }]}
        title="Contactez-nous"
        description="Une question sur un produit, une commande sur mesure ou un devis d'entreprise ? Notre équipe vous répond rapidement."
      />

      <Container className="py-6 md:py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          {/* Coordonnées */}
          <div className="flex flex-col gap-4">
            <Card className="gap-4 border-primary bg-primary py-6 text-primary-foreground">
              <CardHeader className="gap-2">
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <MessageCircle className="size-5" /> Le plus rapide : WhatsApp
                </CardTitle>
                <CardDescription className="text-primary-foreground/75">
                  Écrivez-nous pour une commande, un conseil ou un suivi. Réponse pendant nos horaires d&apos;ouverture.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="sun" size="lg" className="w-full" asChild>
                  <a
                    href={whatsappLink("Bonjour Bénin Cadeau, j'aimerais avoir des informations sur vos offres et services.")}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle /> Écrire sur WhatsApp
                  </a>
                </Button>
              </CardContent>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {CHANNELS.map(({ icon: Icon, title, content, href }) => (
                <Card key={title} className="gap-0 py-4">
                  <CardContent className="flex items-start gap-4 px-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">{title}</p>
                      {href ? (
                        <a href={href} className="mt-0.5 block break-words font-semibold text-foreground hover:text-primary hover:underline">
                          {content}
                        </a>
                      ) : (
                        <p className="mt-0.5 font-semibold text-foreground">{content}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Formulaire */}
          <Card className="gap-6 py-6">
            {sent ? (
              <CardContent className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-secondary text-primary">
                  <CheckCircle2 className="size-7" />
                </span>
                <h2 className="mt-4 text-xl font-bold tracking-tight">Message envoyé</h2>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Merci pour votre message. Un membre de l&apos;équipe Bénin Cadeau reviendra vers vous très rapidement.
                </p>
                <Button variant="outline" className="mt-6" onClick={() => navigate("catalogue")}>
                  Voir le catalogue
                </Button>
              </CardContent>
            ) : (
              <>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Envoyer un message</CardTitle>
                  <CardDescription>Nous vous répondons par e-mail dans les meilleurs délais.</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col">
                  {error && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertCircle />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor="contact-name">
                          Nom complet <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="contact-name"
                          required
                          autoComplete="name"
                          value={form.name}
                          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                          placeholder="Kossi Adjovi"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="contact-email">
                          Adresse e-mail <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="contact-email"
                          required
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                          placeholder="kossi@exemple.bj"
                        />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col gap-2">
                      <Label htmlFor="contact-message">
                        Votre message <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        id="contact-message"
                        required
                        rows={7}
                        value={form.message}
                        onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                        placeholder="Décrivez votre besoin (commande personnalisée, livraison spéciale, devis d'entreprise...)"
                        className="min-h-40 flex-1 resize-none"
                      />
                    </div>
                    <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-fit sm:self-end">
                      {loading ? <Loader2 className="animate-spin" /> : <Send />}
                      {loading ? "Envoi en cours..." : "Envoyer le message"}
                    </Button>
                  </form>
                </CardContent>
              </>
            )}
          </Card>
        </div>
      </Container>

      <section className="border-t bg-muted/60 py-10 md:py-12">
        <Container>
          <SectionHeader title="Questions fréquentes" description="Les réponses aux questions que l'on nous pose le plus souvent." />
          <Card className="gap-0 py-2">
            <CardContent className="px-4 md:px-6">
              <Accordion type="single" collapsible>
                {FAQ.map(({ q, a }, i) => (
                  <AccordionItem key={q} value={`faq-${i}`}>
                    <AccordionTrigger className="text-base">{q}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </Container>
      </section>
    </>
  );
}
