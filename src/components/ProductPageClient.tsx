"use client";

import { useRef, useState } from "react";
import { ShoppingBag, Minus, Plus, Truck, Gift, ShieldCheck, PenLine, Check, MessageCircle, ChevronLeft } from "lucide-react";
import type { Product } from "@/lib/context";
import { useRouter, useCart } from "@/lib/context";
import ProductCard, { formatPrice } from "@/components/ProductCard";
import { Container, PageHeader, SectionHeader } from "@/components/site";
import { Reveal } from "@/components/motion";
import { whatsappLink } from "@/components/brand";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Separator } from "@/app/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { cn } from "@/app/components/ui/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/app/components/ui/accordion";

interface Props {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductPageClient({ product, relatedProducts }: Props) {
  const { navigate } = useRouter();
  const { addToCart } = useCart();

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [added, setAdded] = useState(false);
  const slider = useRef<HTMLDivElement>(null);

  // Galerie mobile : on suit la photo visible pendant le glissement pour mettre à jour les points.
  const onSlide = () => {
    const el = slider.current;
    if (el) setSelectedImage(Math.round(el.scrollLeft / el.clientWidth));
  };
  const goTo = (i: number) => {
    setSelectedImage(i);
    const el = slider.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const soldOut = product.stock <= 0;
  const images = product.images.length ? product.images : ["/1-19.png"];

  const handleAddToCart = () => {
    addToCart(product, quantity, message);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const whatsappHref = whatsappLink(
    `Bonjour Bénin Cadeau, je souhaite commander : ${product.name} (x${quantity})${message ? `. Message : ${message}` : "."}`
  );

  const stock =
    product.stock > 5
      ? { label: "En stock", className: "border-emerald-200 bg-emerald-50 text-emerald-700" }
      : product.stock > 0
        ? { label: `Plus que ${product.stock} en stock`, className: "border-orange-200 bg-orange-50 text-orange-700" }
        : { label: "Rupture de stock", className: "border-red-200 bg-red-50 text-red-700" };

  return (
    <div className="pb-24 lg:pb-0">
      <div className="hidden lg:block">
      <PageHeader
        art="gift"
        crumbs={[
          { label: "Catalogue", page: "catalogue" },
          ...(product.categoryName ? [{ label: product.categoryName, page: "catalogue" as const, params: { category: product.category } }] : []),
          { label: product.name },
        ]}
        title={product.name}
        description={product.categoryName}
      />
      </div>

      {/* Mobile et tablette : photos en pleine largeur, à faire glisser */}
      <div className="relative lg:hidden">
        <div ref={slider} onScroll={onSlide} className="flex aspect-square snap-x snap-mandatory overflow-x-auto bg-muted [scrollbar-width:none] sm:aspect-[4/3] [&::-webkit-scrollbar]:hidden">
          {images.map((img, i) => (
            <img key={i} src={img} alt={i === 0 ? product.name : `${product.name}, vue ${i + 1}`} className="size-full shrink-0 snap-center object-cover" />
          ))}
        </div>
        <button
          onClick={() => navigate("catalogue", product.category ? { category: product.category } : undefined)}
          aria-label="Retour au catalogue"
          className="absolute left-4 top-4 grid size-10 place-items-center rounded-full bg-background/90 shadow-md backdrop-blur"
        >
          <ChevronLeft className="size-5" />
        </button>
        {product.isPersonalizable && (
          <Badge className="absolute right-4 top-4 border-0 bg-sun text-ink shadow-md"><PenLine /> Personnalisable</Badge>
        )}
        {images.length > 1 && (
          <div className="absolute inset-x-0 bottom-10 flex justify-center gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Photo ${i + 1}`}
                className={cn("h-1.5 rounded-full transition-all", i === selectedImage ? "w-6 bg-white" : "w-1.5 bg-white/60")}
              />
            ))}
          </div>
        )}
      </div>

      <Container className="relative -mt-6 rounded-t-3xl bg-background pb-6 pt-6 lg:mt-0 lg:rounded-none lg:bg-transparent lg:py-8">
        <div className="grid animate-rise gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Galerie (ordinateur) */}
          <div className="hidden lg:block">
            <div className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
              <img src={images[selectedImage]} alt={product.name} className="size-full object-cover" />
              {product.isPersonalizable && (
                <Badge variant="secondary" className="absolute left-3 top-3 shadow-sm"><PenLine /> Personnalisable</Badge>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={cn(
                      "aspect-square overflow-hidden rounded-lg border-2 transition-colors",
                      i === selectedImage ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    <img src={img} alt={`Vue ${i + 1}`} className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Infos */}
          <div className="flex flex-col">
            {product.categoryName && <p className="text-xs font-bold uppercase tracking-wider text-sun-deep lg:text-sm lg:font-medium lg:normal-case lg:tracking-normal lg:text-muted-foreground">{product.categoryName}</p>}
            <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">{product.name}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="text-2xl font-bold text-primary md:text-3xl">{formatPrice(product.price)}</span>
              {product.originalPrice && <span className="text-muted-foreground line-through">{formatPrice(product.originalPrice)}</span>}
              <Badge variant="outline" className={stock.className}>{stock.label}</Badge>
            </div>

            <p className="mt-4 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground lg:line-clamp-4 lg:text-base">{product.description}</p>

            <Separator className="my-5 lg:my-6" />

            {product.isPersonalizable && (
              <div className="mb-5 space-y-2 lg:mb-6">
                <Label htmlFor="perso">Votre personnalisation <span className="font-normal text-muted-foreground">(facultatif)</span></Label>
                <Textarea
                  id="perso"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ex : Prénom à graver : Marie, couleur souhaitée : rose"
                  rows={3}
                  className="resize-none"
                />
              </div>
            )}

            <div className="hidden items-center justify-between gap-4 lg:flex">
              <div>
                <Label className="mb-2 block">Quantité</Label>
                <div className="flex w-fit items-center rounded-md border">
                  <Button variant="ghost" size="icon" onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Diminuer">
                    <Minus />
                  </Button>
                  <span className="w-10 text-center font-semibold">{quantity}</span>
                  <Button variant="ghost" size="icon" onClick={() => setQuantity((q) => Math.min(Math.max(product.stock, 1), q + 1))} aria-label="Augmenter">
                    <Plus />
                  </Button>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="text-xl font-bold">{formatPrice(product.price * quantity)}</p>
              </div>
            </div>

            <div className="mt-6 hidden gap-3 lg:flex">
              <Button size="xl" className="flex-1" onClick={handleAddToCart} disabled={soldOut}>
                {added ? <Check /> : <ShoppingBag />} {added ? "Ajouté au panier" : soldOut ? "Épuisé" : "Ajouter au panier"}
              </Button>
              <Button size="xl" variant="outline" className="flex-1" asChild>
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer"><MessageCircle /> Commander sur WhatsApp</a>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-muted/60 p-3 text-center lg:mt-6 lg:rounded-xl lg:border lg:bg-muted/50">
              {[
                { icon: Truck, text: `Livré en ${product.deliveryDays}` },
                { icon: ShieldCheck, text: "Paiement sécurisé" },
                { icon: Gift, text: "Emballage cadeau" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex flex-col items-center gap-1.5 px-1">
                  <Icon className="size-5 text-primary" />
                  <span className="text-xs font-medium">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile : détails en accordéon */}
        <Accordion type="single" collapsible defaultValue="description" className="mt-6 lg:hidden">
          <AccordionItem value="description">
            <AccordionTrigger className="text-base">Description</AccordionTrigger>
            <AccordionContent>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">{product.description}</p>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="livraison">
            <AccordionTrigger className="text-base">Livraison et paiement</AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-3 text-sm text-muted-foreground">
                <li className="flex gap-3"><Truck className="size-5 shrink-0 text-primary" /> Délai de livraison de ce produit : {product.deliveryDays}. 24h à Cotonou, 48h dans le reste du Bénin.</li>
                <li className="flex gap-3"><ShieldCheck className="size-5 shrink-0 text-primary" /> Paiement par MTN MoMo, Moov Money ou carte bancaire via FedaPay.</li>
                <li className="flex gap-3"><Gift className="size-5 shrink-0 text-primary" /> Emballage cadeau inclus, suivi de la commande avec votre numéro.</li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <Tabs defaultValue="description" className="mt-10 hidden lg:flex">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="livraison">Livraison et paiement</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-4 rounded-xl border p-5 md:p-6">
            <p className="whitespace-pre-line leading-relaxed text-muted-foreground">{product.description}</p>
          </TabsContent>
          <TabsContent value="livraison" className="mt-4 rounded-xl border p-5 md:p-6">
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-3"><Truck className="size-5 shrink-0 text-primary" /> Délai de livraison de ce produit : {product.deliveryDays}. 24h à Cotonou, 48h dans le reste du Bénin.</li>
              <li className="flex gap-3"><ShieldCheck className="size-5 shrink-0 text-primary" /> Paiement par MTN MoMo, Moov Money ou carte bancaire via FedaPay.</li>
              <li className="flex gap-3"><Gift className="size-5 shrink-0 text-primary" /> Emballage cadeau inclus, suivi de la commande avec votre numéro.</li>
            </ul>
          </TabsContent>
        </Tabs>
      </Container>

      {relatedProducts.length > 0 && (
        <section className="border-t bg-muted/60 py-8 md:py-12">
          <Container>
            <SectionHeader title="Vous aimerez aussi" />
            <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
              {relatedProducts.map((p, i) => (
                <Reveal key={p.id} index={i} className="w-[46%] shrink-0 snap-start md:w-auto">
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Barre d'achat mobile, au-dessus de la navigation du bas : quantité, WhatsApp et ajout au panier */}
      <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+64px)] z-40 border-t bg-background/95 px-4 py-2.5 shadow-[0_-8px_24px_-16px_rgba(10,15,53,0.35)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <div className="flex h-11 shrink-0 items-center rounded-full border">
            <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Diminuer" className="grid size-10 place-items-center text-muted-foreground">
              <Minus className="size-4" />
            </button>
            <span className="w-6 text-center text-sm font-bold">{quantity}</span>
            <button onClick={() => setQuantity((q) => Math.min(Math.max(product.stock, 1), q + 1))} aria-label="Augmenter" className="grid size-10 place-items-center text-muted-foreground">
              <Plus className="size-4" />
            </button>
          </div>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Commander sur WhatsApp"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600"
          >
            <MessageCircle className="size-5" />
          </a>
          <Button className="h-11 min-w-0 flex-1 rounded-full" onClick={handleAddToCart} disabled={soldOut}>
            {added ? <Check /> : <ShoppingBag />}
            {added ? "Ajouté" : soldOut ? "Épuisé" : (
              <span className="flex min-w-0 items-baseline gap-1.5 truncate">
                Ajouter <span className="text-xs font-semibold text-sun">{formatPrice(product.price * quantity)}</span>
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
