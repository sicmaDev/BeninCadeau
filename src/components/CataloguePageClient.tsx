"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { Search, X, ChevronLeft, ChevronRight, SlidersHorizontal, SearchX } from "lucide-react";
import type { Product } from "@/lib/context";
import { useRouter } from "@/lib/context";
import ProductCard from "@/components/ProductCard";
import { Reveal } from "@/components/motion";
import { Container, PageHeader, EmptyState } from "@/components/site";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Separator } from "@/app/components/ui/separator";
import { Badge } from "@/app/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/app/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter, SheetClose } from "@/app/components/ui/sheet";
import { OCCASIONS, RECIPIENTS } from "@/utils/catalogue";
import { cn } from "@/app/components/ui/utils";

// Produits par page : 9 sur mobile (grille de 2), 12 à partir de la tablette (4 rangées de 3)
const PAGE_SIZE_MOBILE = 9;
const PAGE_SIZE_DESKTOP = 12;

// Numéros affichés : premières, dernières et voisines de la page courante, « … » entre les deux
function pageList(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, 2, total - 1, total, current - 1, current, current + 1]);
  const list = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  return list.flatMap((n, i) => (i > 0 && n - list[i - 1] > 1 ? (["…", n] as const) : [n]));
}

const sortOptions = [
  { value: "default", label: "Nouveautés" },
  { value: "price-asc", label: "Prix croissant" },
  { value: "price-desc", label: "Prix décroissant" },
  { value: "name", label: "Nom (A à Z)" },
];

const budgets = [
  { key: "all", label: "Tous les prix", min: undefined, max: undefined },
  { key: "0-10000", label: "Moins de 10 000 F", min: undefined, max: 10000 },
  { key: "10000-25000", label: "10 000 – 25 000 F", min: 10000, max: 25000 },
  { key: "25000-50000", label: "25 000 – 50 000 F", min: 25000, max: 50000 },
  { key: "50000-", label: "Plus de 50 000 F", min: 50000, max: undefined },
];

const budgetKeyFrom = (min?: string, max?: string) =>
  `${min && min !== "0" ? min : max ? "0" : ""}-${max ?? ""}`.replace(/^-$/, "all");

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Props {
  categories: Category[];
  products: Product[];
}

export default function CataloguePageClient({ categories, products }: Props) {
  const { params } = useRouter();
  const [search, setSearch] = useState(params.search || "");
  const [category, setCategory] = useState(params.category || "all");
  const [budget, setBudget] = useState(budgetKeyFrom(params.min, params.max));
  const [personalOnly, setPersonalOnly] = useState(params.personnalisable === "1");
  const [occasion, setOccasion] = useState(params.occasion || "all");
  const [recipient, setRecipient] = useState(params.pour || "all");
  const [sortBy, setSortBy] = useState("default");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_DESKTOP);

  // La taille de page suit la largeur de l'écran
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const apply = () => setPageSize(mq.matches ? PAGE_SIZE_DESKTOP : PAGE_SIZE_MOBILE);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  const topRef = useRef<HTMLDivElement | null>(null);
  const firstRender = useRef(true);

  // Les liens de l'accueil (occasion, budget, recherche) arrivent par l'URL
  useEffect(() => {
    setSearch(params.search || "");
    setCategory(params.category || "all");
    setBudget(budgetKeyFrom(params.min, params.max));
    setPersonalOnly(params.personnalisable === "1");
    setOccasion(params.occasion || "all");
    setRecipient(params.pour || "all");
    setPage(1);
  }, [params]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Après l'affichage de la nouvelle page (plus courte, peut-être) : retour en haut de la liste
    const frame = requestAnimationFrame(() => {
      if (topRef.current) {
        window.scrollTo({ top: topRef.current.getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [page]);

  const active = useMemo(() => products.filter((p) => p.isActive), [products]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    active.forEach((p) => (map[p.category] = (map[p.category] || 0) + 1));
    return map;
  }, [active]);

  const filtered = useMemo(() => {
    let list = active;
    if (category !== "all") list = list.filter((p) => p.category === category);
    if (personalOnly) list = list.filter((p) => p.isPersonalizable);
    if (occasion !== "all") list = list.filter((p) => p.occasions.includes(occasion));
    if (recipient !== "all") list = list.filter((p) => p.recipients.includes(recipient));
    const b = budgets.find((x) => x.key === budget);
    if (b?.min !== undefined) list = list.filter((p) => p.price >= b.min!);
    if (b?.max !== undefined) list = list.filter((p) => p.price <= b.max!);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || (p.categoryName || "").toLowerCase().includes(q)
      );
    }
    switch (sortBy) {
      case "price-asc":
        return [...list].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...list].sort((a, b) => b.price - a.price);
      case "name":
        return [...list].sort((a, b) => a.name.localeCompare(b.name, "fr"));
      default:
        return list;
    }
  }, [active, search, category, budget, personalOnly, occasion, recipient, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const activeCat = categories.find((c) => c.slug === category);
  const activeFilters =
    (category !== "all" ? 1 : 0) + (budget !== "all" ? 1 : 0) + (personalOnly ? 1 : 0) + (occasion !== "all" ? 1 : 0) + (recipient !== "all" ? 1 : 0);

  // Occasions et destinataires réellement présents dans le catalogue
  const usedOccasions = OCCASIONS.filter((o) => active.some((p) => p.occasions.includes(o.slug)));
  const usedRecipients = RECIPIENTS.filter((r) => active.some((p) => p.recipients.includes(r.slug)));

  const reset = () => {
    setSearch("");
    setCategory("all");
    setBudget("all");
    setPersonalOnly(false);
    setOccasion("all");
    setRecipient("all");
    setPage(1);
  };

  const chips = (items: readonly { slug: string; label: string }[], value: string, onChange: (v: string) => void) => (
    <div className="flex flex-wrap gap-1.5">
      {[{ slug: "all", label: "Tous" }, ...items].map((o) => (
        <button
          key={o.slug}
          type="button"
          onClick={() => {
            onChange(o.slug);
            setPage(1);
          }}
          aria-pressed={value === o.slug}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
            value === o.slug ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/40"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );

  const filters = (
    <div className="space-y-6">
      <div>
        <p className="mb-3 text-sm font-semibold">Catégories</p>
        <RadioGroup value={category} onValueChange={(v) => { setCategory(v); setPage(1); }} className="gap-2.5">
          {[{ id: "all", name: "Toutes", slug: "all" }, ...categories].map((c) => (
            <div key={c.slug} className="flex items-center gap-2.5">
              <RadioGroupItem value={c.slug} id={`cat-${c.slug}`} />
              <Label htmlFor={`cat-${c.slug}`} className="flex-1 cursor-pointer text-sm font-normal">
                {c.name}
              </Label>
              <span className="text-xs text-muted-foreground">{c.slug === "all" ? active.length : counts[c.slug] || 0}</span>
            </div>
          ))}
        </RadioGroup>
      </div>
      {usedOccasions.length > 0 && (
        <>
          <Separator />
          <div>
            <p className="mb-3 text-sm font-semibold">Occasion</p>
            {chips(usedOccasions, occasion, setOccasion)}
          </div>
        </>
      )}
      {usedRecipients.length > 0 && (
        <>
          <Separator />
          <div>
            <p className="mb-3 text-sm font-semibold">Pour qui ?</p>
            {chips(usedRecipients, recipient, setRecipient)}
          </div>
        </>
      )}
      <Separator />
      <div>
        <p className="mb-3 text-sm font-semibold">Budget</p>
        <RadioGroup value={budget} onValueChange={(v) => { setBudget(v); setPage(1); }} className="gap-2.5">
          {budgets.map((b) => (
            <div key={b.key} className="flex items-center gap-2.5">
              <RadioGroupItem value={b.key} id={`budget-${b.key}`} />
              <Label htmlFor={`budget-${b.key}`} className="cursor-pointer text-sm font-normal">{b.label}</Label>
            </div>
          ))}
        </RadioGroup>
      </div>
      <Separator />
      <div className="flex items-center gap-2.5">
        <Checkbox id="perso" checked={personalOnly} onCheckedChange={(v) => { setPersonalOnly(v === true); setPage(1); }} />
        <Label htmlFor="perso" className="cursor-pointer text-sm font-normal">Personnalisables uniquement</Label>
      </div>
    </div>
  );

  return (
    <>
      <PageHeader
        crumbs={activeCat ? [{ label: "Catalogue", page: "catalogue" }, { label: activeCat.name }] : [{ label: "Catalogue" }]}
        title={activeCat ? activeCat.name : "Catalogue"}
        description="Cadeaux livrés à Cotonou en 24h et partout au Bénin."
      />

      <Container className="py-6 md:py-8">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          {/* Filtres, desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-[124px] rounded-xl border p-5">
              <div className="mb-5 flex items-center justify-between">
                <p className="font-semibold">Filtres</p>
                {activeFilters > 0 && (
                  <button onClick={reset} className="text-xs font-medium text-primary hover:underline">Réinitialiser</button>
                )}
              </div>
              {filters}
            </div>
          </aside>

          <div ref={topRef} className="min-w-0">
            {/* Barre d'outils */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Rechercher un cadeau…"
                  className="h-10 pl-9 pr-9"
                />
                {search && (
                  <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label="Effacer">
                    <X className="size-4" />
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="h-10 flex-1 lg:hidden">
                      <SlidersHorizontal /> Filtres
                      {activeFilters > 0 && <Badge className="ml-1 h-5 px-1.5">{activeFilters}</Badge>}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[85vw] max-w-sm overflow-y-auto">
                    <SheetHeader>
                      <SheetTitle>Filtres</SheetTitle>
                    </SheetHeader>
                    <div className="px-4">{filters}</div>
                    <SheetFooter className="flex-row gap-2">
                      <Button variant="outline" className="flex-1" onClick={reset}>Réinitialiser</Button>
                      <SheetClose asChild>
                        <Button className="flex-1">Voir {filtered.length} résultat{filtered.length > 1 ? "s" : ""}</Button>
                      </SheetClose>
                    </SheetFooter>
                  </SheetContent>
                </Sheet>
                <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
                  <SelectTrigger className="h-10 flex-1 sm:w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>
                <span className="font-semibold text-foreground">{filtered.length}</span> produit{filtered.length > 1 ? "s" : ""}
              </span>
              {activeFilters > 0 && (
                <Button variant="link" size="sm" className="h-auto p-0 lg:hidden" onClick={reset}>Réinitialiser les filtres</Button>
              )}
            </div>

            {paginated.length > 0 ? (
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                {paginated.map((p, i) => (
                  <Reveal key={p.id} index={i % 3}>
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <EmptyState
                className="mt-4"
                icon={SearchX}
                title="Aucun produit ne correspond"
                description="Essayez une autre occasion, un autre budget ou une autre recherche."
                action={<Button onClick={reset}>Voir tous les produits</Button>}
              />
            )}

            {totalPages > 1 && (
              <div className="mt-8 flex flex-col items-center gap-3">
                <nav className="flex items-center justify-center gap-1" aria-label="Pagination">
                  <Button variant="outline" size="icon" className="rounded-full" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label="Page précédente">
                    <ChevronLeft />
                  </Button>
                  {pageList(currentPage, totalPages).map((n, i) =>
                    n === "…" ? (
                      <span key={`gap-${i}`} className="w-6 text-center text-muted-foreground">…</span>
                    ) : (
                      <Button
                        key={n}
                        variant={n === currentPage ? "default" : "ghost"}
                        size="icon"
                        className="rounded-full"
                        onClick={() => setPage(n)}
                        aria-current={n === currentPage ? "page" : undefined}
                      >
                        {n}
                      </Button>
                    )
                  )}
                  <Button variant="outline" size="icon" className="rounded-full" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)} aria-label="Page suivante">
                    <ChevronRight />
                  </Button>
                </nav>
                <p className="text-xs text-muted-foreground">
                  Produits {(currentPage - 1) * pageSize + 1} à {Math.min(currentPage * pageSize, filtered.length)} sur {filtered.length}
                </p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}
