"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Container, PageHeader, type BannerArt } from "@/components/site";
import { Reveal } from "@/components/motion";
import { Button } from "@/app/components/ui/button";
import { CONTACT_EMAIL, PHONE_DISPLAY, whatsappLink } from "@/components/brand";

export interface LegalSection {
  id: string;
  icon: LucideIcon;
  title: string;
  body: ReactNode;
}

// Mise en page commune aux pages légales : sommaire collant à gauche, sections en cartes.
export default function LegalPage({
  art,
  title,
  description,
  crumb,
  updatedAt,
  intro,
  sections,
}: {
  art: BannerArt;
  title: string;
  description: string;
  crumb: string;
  updatedAt: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageHeader art={art} crumbs={[{ label: crumb }]} title={title} description={description} />

      <Container className="py-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:gap-12">
          <aside className="hidden lg:block">
            <nav className="sticky top-[124px] rounded-2xl border bg-card p-5 shadow-sm">
              <p className="mb-3 text-sm font-bold">Sommaire</p>
              <ol className="space-y-1">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="flex gap-2 rounded-lg px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                    >
                      <span className="font-semibold text-sun-deep">{String(i + 1).padStart(2, "0")}</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="min-w-0 space-y-5">
            <Reveal className="rounded-2xl border bg-secondary/60 p-5 text-sm leading-relaxed md:p-6 md:text-base">
              {intro}
              <p className="mt-3 text-xs text-muted-foreground">Dernière mise à jour : {updatedAt}</p>
            </Reveal>

            {sections.map(({ id, icon: Icon, title: t, body }, i) => (
              <Reveal key={id} index={i % 3}>
                <section id={id} className="scroll-mt-32 rounded-2xl border bg-card p-5 shadow-sm md:p-7">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                      <Icon className="size-5" />
                    </span>
                    <h2 className="text-lg font-bold md:text-xl">
                      <span className="mr-2 text-sun-deep">{String(i + 1).padStart(2, "0")}.</span>
                      {t}
                    </h2>
                  </div>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground md:text-[15px] [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground [&_ul]:space-y-1.5">
                    {body}
                  </div>
                </section>
              </Reveal>
            ))}

            <Reveal className="flex flex-col gap-4 rounded-2xl bg-primary p-6 text-primary-foreground md:flex-row md:items-center md:justify-between md:p-8">
              <div>
                <p className="text-lg font-bold">Une question sur ce document ?</p>
                <p className="mt-1 text-sm text-primary-foreground/75">Notre équipe vous répond par e-mail, téléphone ou WhatsApp.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="sun" asChild>
                  <a href={whatsappLink("Bonjour Bénin Cadeau, j'ai une question sur vos conditions.")} target="_blank" rel="noopener noreferrer">
                    <MessageCircle /> WhatsApp
                  </a>
                </Button>
                <Button variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" asChild>
                  <a href={`mailto:${CONTACT_EMAIL}`}>
                    <Mail /> E-mail
                  </a>
                </Button>
                <Button variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" asChild>
                  <a href="tel:+2290163904000">
                    <Phone /> {PHONE_DISPLAY}
                  </a>
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </>
  );
}
