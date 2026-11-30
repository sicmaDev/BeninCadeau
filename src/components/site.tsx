"use client";

import { Fragment, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/app/components/ui/breadcrumb";
import { cn } from "@/app/components/ui/utils";
import { useRouter, type PageName } from "@/lib/context";
import { BlueBackdrop, Star } from "./decor";
import { Reveal } from "./motion";

// Illustrations Storyset (public/illustrations), recolorées aux couleurs de la marque.
export type BannerArt =
  | "gifts"
  | "gift"
  | "delivery"
  | "contact-us"
  | "shopping-bag"
  | "mobile-payments"
  | "payment-information"
  | "account"
  | "checking-boxes"
  | "team-spirit"
  | "privacy-policy"
  | "gdpr";

// Illustration de gauche associée à celle de droite, pour que la bannière soit équilibrée.
const LEFT_ART: Record<BannerArt, string> = {
  gifts: "window-shopping",
  gift: "send-gift",
  delivery: "location-tracking",
  "contact-us": "mail",
  "shopping-bag": "add-to-cart",
  "mobile-payments": "credit-card-payment",
  "payment-information": "free-shipping",
  account: "sign-up",
  "checking-boxes": "address",
  "team-spirit": "team-work",
  "privacy-policy": "gdpr",
  gdpr: "checking-boxes",
};

// Briques de mise en page communes à toutes les pages client :
// même largeur, même en-tête, mêmes titres de section, mêmes états vides.

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export interface Crumb {
  label: string;
  page?: PageName;
  params?: Record<string, string>;
}

// Bannière en tête de chaque page : fond bleu avec courbes et illustrations,
// titre et fil d'Ariane centrés, vague de transition en bas.
export function PageHeader({
  crumbs,
  title,
  description,
  actions,
  art = "gifts",
}: {
  crumbs: Crumb[];
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  art?: BannerArt;
}) {
  const { navigate } = useRouter();
  const all: Crumb[] = [{ label: "Accueil", page: "home" }, ...crumbs];

  return (
    <section className="relative isolate overflow-hidden text-primary-foreground">
      <BlueBackdrop>
        {/* Mobile et tablette : pas d'illustration, un halo et des anneaux derrière le titre
            et quelques confettis dans les coins pour habiller le fond. */}
        <div aria-hidden="true" className="absolute inset-0 lg:hidden">
          <div className="absolute left-1/2 top-[44%] size-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(39_51_168/1)_35%,transparent)] sm:size-[340px]" />
          <div className="absolute left-1/2 top-[44%] size-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 sm:size-[420px]" />
          <div className="absolute left-1/2 top-[44%] size-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.08] sm:size-[540px]" />
          <div className="absolute left-1/2 top-[44%] size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-sun/30 sm:size-[680px]" />
          <Star className="absolute left-[8%] top-6 size-4 animate-float text-sun/80" />
          <Star className="absolute right-[10%] top-10 size-3 animate-float-slow text-white/60" />
          <Star className="absolute bottom-14 right-[16%] size-3.5 animate-float text-sun/60" />
          <Star className="absolute bottom-20 left-[12%] size-2.5 animate-float-slow text-white/50" />
          <span className="absolute left-[20%] top-[18%] size-2 rotate-12 rounded-sm bg-sun/70" />
          <span className="absolute right-[22%] top-[26%] h-1.5 w-3.5 -rotate-12 rounded-full bg-white/40" />
          <span className="absolute bottom-[30%] left-[6%] size-1.5 rounded-full bg-white/50" />
          <span className="absolute bottom-[34%] right-[6%] h-1.5 w-3 rotate-45 rounded-full bg-sun/60" />
        </div>
      </BlueBackdrop>
      <img
        src={`/illustrations/${LEFT_ART[art]}.svg`}
        alt=""
        aria-hidden="true"
        className="absolute bottom-12 left-[2%] hidden h-[68%] max-w-[300px] -scale-x-100 animate-pop object-contain drop-shadow-2xl lg:block xl:left-[5%]"
      />
      <img
        src={`/illustrations/${art}.svg`}
        alt=""
        aria-hidden="true"
        className="absolute bottom-12 right-[2%] hidden h-[72%] max-w-[320px] animate-pop object-contain drop-shadow-2xl [animation-delay:150ms] lg:block xl:right-[5%]"
      />
      <Star className="absolute left-[22%] top-8 hidden size-4 text-sun/70 md:block" />
      <Star className="absolute right-[24%] top-12 hidden size-3 text-white/50 md:block" />
      <Star className="absolute bottom-16 left-[30%] hidden size-3 text-white/40 md:block" />


      <Container className="relative flex flex-col items-center pb-16 pt-10 text-center md:pb-24 md:pt-14 lg:pt-14">
        <h1 className="max-w-2xl animate-rise text-3xl font-extrabold tracking-tight md:text-4xl lg:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-xl animate-rise text-sm text-primary-foreground/75 [animation-delay:120ms] md:text-base">{description}</p>}
        <Breadcrumb className="mt-5 animate-rise [animation-delay:220ms]">
          <BreadcrumbList className="justify-center rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-primary-foreground/70 backdrop-blur">
            {all.map((c, i) => {
              const last = i === all.length - 1;
              return (
                <Fragment key={`${c.label}-${i}`}>
                  <BreadcrumbItem>
                    {last || !c.page ? (
                      <BreadcrumbPage className="font-medium text-sun">{c.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild className="hover:text-white">
                        <button onClick={() => navigate(c.page!, c.params)}>{c.label}</button>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {!last && <BreadcrumbSeparator className="text-primary-foreground/40" />}
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
        {actions && <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{actions}</div>}
      </Container>
    </section>
  );
}

export function SectionHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <Reveal className={cn("mb-6 flex items-end justify-between gap-4 md:mb-8", className)}>
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground md:text-base">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-xl border border-dashed px-6 py-12 text-center", className)}>
      <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
        <Icon className="size-6" />
      </span>
      <p className="mt-4 font-semibold text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export const formatAmount = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
