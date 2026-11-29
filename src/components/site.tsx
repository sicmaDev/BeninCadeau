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
import {
  BlueBackdrop,
  Star,
  BalloonsIllustration,
  GiftsIllustration,
  DeliveryIllustration,
  ChatIllustration,
  BagIllustration,
  PaymentIllustration,
  AccountIllustration,
} from "./decor";

export type BannerArt = "gifts" | "delivery" | "chat" | "bag" | "payment" | "account";

// Illustration de droite propre à chaque page.
function BannerArtwork({ art }: { art: BannerArt }) {
  const cls = "absolute bottom-14 right-[3%] hidden w-48 lg:block xl:right-[7%]";
  switch (art) {
    case "delivery":
      return <DeliveryIllustration className={cls} />;
    case "chat":
      return <ChatIllustration className={cls} />;
    case "bag":
      return <BagIllustration className={cls} />;
    case "payment":
      return <PaymentIllustration className={cls} />;
    case "account":
      return <AccountIllustration className={cls} />;
    default:
      return <GiftsIllustration onDark className="absolute bottom-12 right-[3%] hidden w-44 lg:block xl:right-[7%]" />;
  }
}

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
      <BlueBackdrop />
      {art === "gifts" && <BalloonsIllustration className="absolute bottom-10 left-[4%] hidden w-20 lg:block xl:left-[8%]" />}
      <BannerArtwork art={art} />
      <Star className="absolute left-[22%] top-8 hidden size-4 text-sun/70 md:block" />
      <Star className="absolute right-[24%] top-12 hidden size-3 text-white/50 md:block" />
      <Star className="absolute bottom-16 left-[30%] hidden size-3 text-white/40 md:block" />

      <Container className="relative flex flex-col items-center pb-16 pt-10 text-center md:pb-24 md:pt-14">
        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight md:text-4xl lg:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm text-primary-foreground/75 md:text-base">{description}</p>}
        <Breadcrumb className="mt-5">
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
    <div className={cn("mb-6 flex items-end justify-between gap-4 md:mb-8", className)}>
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground md:text-base">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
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
