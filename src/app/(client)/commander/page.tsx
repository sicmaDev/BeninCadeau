"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, ArrowRight, CreditCard, Smartphone, Loader2, MapPin, ShieldCheck, Lock, BookmarkPlus, type LucideIcon } from "lucide-react";
import { Checkbox } from "@/app/components/ui/checkbox";
import { formatPrice } from "@/components/ProductCard";
import { Container, PageHeader } from "@/components/site";
import { unitPrice, useRouter, useCart, useAuth } from "@/lib/context";
import { toast } from "@/lib/toast";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Separator } from "@/app/components/ui/separator";
import { Alert, AlertDescription } from "@/app/components/ui/alert";
import { RadioGroup, RadioGroupItem } from "@/app/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { cn } from "@/app/components/ui/utils";

type PaymentMethod = "mtn" | "moov" | "card";

interface ShippingZone {
  id: number;
  name: string;
  deliveryFee: number;
}

interface SavedAddress {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  address: string;
  shippingZoneId: number | null;
  isDefault: boolean;
}

function StepHeader({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <CardHeader className="flex items-start gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
        {n}
      </span>
      <div className="space-y-1">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        <CardDescription>{text}</CardDescription>
      </div>
    </CardHeader>
  );
}

export default function CheckoutPage() {
  const { navigate } = useRouter();
  const { cart, subtotal } = useCart();
  const { user } = useAuth();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    zoneId: "",
    paymentMethod: "mtn" as PaymentMethod,
  });

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        name: f.name || user.name || "",
        email: f.email || user.email || "",
        phone: f.phone || user.phone || "",
        address: f.address || user.address || "",
      }));
    }
  }, [user]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  // Carnet d'adresses (clients connectés)
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [addressId, setAddressId] = useState<number | null>(null);
  const [saveAddress, setSaveAddress] = useState(false);

  const applyAddress = (a: SavedAddress) => {
    setAddressId(a.id);
    setForm((f) => ({
      ...f,
      name: a.recipientName,
      phone: a.phone,
      address: a.address,
      zoneId: a.shippingZoneId ? a.shippingZoneId.toString() : f.zoneId,
    }));
    setErrors({});
  };

  useEffect(() => {
    if (!user) return;
    fetch("/api/addresses")
      .then((r) => (r.ok ? r.json() : { addresses: [] }))
      .then((d: { addresses: SavedAddress[] }) => {
        setAddresses(d.addresses || []);
        const def = (d.addresses || []).find((a) => a.isDefault);
        if (def) applyAddress(def);
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);
  const [loading, setLoading] = useState(false);
  const [shippingZones, setShippingZones] = useState<ShippingZone[]>([]);

  // Charger les zones de livraison de la base de données
  useEffect(() => {
    fetch("/api/shipping-zones")
      .then((res) => res.json())
      .then((data) => {
        if (data.zones) {
          setShippingZones(data.zones);
        }
      })
      .catch((err) => console.error("Error loading shipping zones", err));
  }, []);

  // Rediriger vers le panier si le panier est vide
  useEffect(() => {
    if (cart.items.length === 0 && !loading) {
      navigate("cart");
    }
  }, [cart.items.length, loading, navigate]);

  const selectedZone = shippingZones.find((z) => z.id.toString() === form.zoneId);
  const deliveryFee = selectedZone?.deliveryFee || 0;
  const discount = cart.promoDiscount ? subtotal * cart.promoDiscount : 0;
  const total = subtotal - discount + deliveryFee;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Le nom est requis";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Email invalide";
    if (!form.phone.trim()) e.phone = "Le téléphone est requis";
    if (!form.address.trim()) e.address = "L'adresse est requise";
    if (!form.zoneId) e.zoneId = "Veuillez sélectionner une zone";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    const payload = {
      clientName: form.name,
      clientEmail: form.email,
      clientPhone: form.phone,
      shippingAddress: form.address,
      shippingZoneId: parseInt(form.zoneId, 10),
      promoCode: cart.promoCode || undefined,
      items: cart.items.map((item) => ({
        productId: parseInt(item.product.id, 10),
        quantity: item.quantity,
        customizationMessage: item.personalMessage || null,
        color: item.color || null,
        packagingId: item.packaging?.id || null,
        customerPhoto: item.photo || null,
      })),
    };

    // Enregistrer la nouvelle adresse dans le carnet, sans bloquer la commande si ça échoue
    if (user && saveAddress && !addressId) {
      fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: "Adresse",
          recipientName: form.name,
          phone: form.phone,
          address: form.address,
          shippingZoneId: form.zoneId ? parseInt(form.zoneId, 10) : null,
          isDefault: addresses.length === 0,
        }),
      }).catch(() => {});
    }

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        // Rediriger vers l'URL de paiement FedaPay ou la page de confirmation locale
        window.location.href = data.checkoutUrl;
      } else {
        toast.error(data.error || "Une erreur est survenue lors de la création de la commande.");
      }
    } catch (err) {
      toast.error("Erreur de connexion lors de la commande.");
    } finally {
      setLoading(false);
    }
  };

  const setValue = (field: string, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((err) => { const n = { ...err }; delete n[field]; return n; });
  };

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(field, e.target.value);

  const paymentOptions: { id: PaymentMethod; label: string; icon: LucideIcon; hint: string }[] = [
    { id: "mtn", label: "MTN Mobile Money", icon: Smartphone, hint: "Paiement via MTN Mobile Money" },
    { id: "moov", label: "Moov Money", icon: Smartphone, hint: "Paiement via Moov Money" },
    { id: "card", label: "Carte Bancaire", icon: CreditCard, hint: "Visa, Mastercard acceptés" },
  ];

  if (cart.items.length === 0 && !loading) {
    return null;
  }

  const fieldError = (field: string) =>
    errors[field] ? <p className="text-xs font-medium text-destructive">{errors[field]}</p> : null;

  return (
    <div className="pb-36 lg:pb-0">
      <PageHeader
        art="mobile-payments"
        crumbs={[{ label: "Panier", page: "cart" }, { label: "Commande" }]}
        title="Finaliser la commande"
        description="Renseignez vos coordonnées, votre zone de livraison et votre moyen de paiement."
        actions={
          <Button variant="outline" onClick={() => navigate("cart")}>
            <ArrowLeft /> Retour au panier
          </Button>
        }
      />

      <Container className="py-6 md:py-8">
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <div className="flex flex-col gap-6">
              {/* 1. Coordonnées */}
              <Card>
                <StepHeader n={1} title="Coordonnées" text="Pour vous tenir informé de votre commande." />
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="co-name">Nom complet *</Label>
                    <Input id="co-name" value={form.name} onChange={set("name")} type="text" autoComplete="name" placeholder="Kossi Adjovi" aria-invalid={!!errors.name} />
                    {fieldError("name")}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="co-email">Email *</Label>
                    <Input id="co-email" value={form.email} onChange={set("email")} type="email" autoComplete="email" placeholder="kossi@exemple.bj" aria-invalid={!!errors.email} />
                    {fieldError("email")}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="co-phone">Téléphone *</Label>
                    <Input id="co-phone" value={form.phone} onChange={set("phone")} type="tel" autoComplete="tel" placeholder="+229 97 00 00 00" aria-invalid={!!errors.phone} />
                    {fieldError("phone")}
                  </div>
                </CardContent>
              </Card>

              {/* 2. Livraison */}
              <Card>
                <StepHeader n={2} title="Livraison" text="Choisissez votre zone et précisez l'adresse." />
                <CardContent className="grid gap-4 sm:grid-cols-2">
                  {addresses.length > 0 && (
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Mes adresses</Label>
                      <div className="flex flex-wrap gap-2">
                        {addresses.map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => applyAddress(a)}
                            className={cn(
                              "rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                              addressId === a.id ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-primary/40"
                            )}
                          >
                            <span className="block font-semibold">{a.label}</span>
                            <span className="block max-w-[14rem] truncate text-xs text-muted-foreground">{a.address}</span>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setAddressId(null);
                            setForm((f) => ({ ...f, address: "", zoneId: "" }));
                          }}
                          className={cn(
                            "rounded-xl border border-dashed px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40",
                            addressId === null && "border-primary text-primary"
                          )}
                        >
                          Nouvelle adresse
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="co-zone">Zone de livraison *</Label>
                    <Select value={form.zoneId} onValueChange={(v) => setValue("zoneId", v)}>
                      <SelectTrigger id="co-zone" className="w-full" aria-invalid={!!errors.zoneId}>
                        <MapPin className="text-muted-foreground" />
                        <SelectValue placeholder="Sélectionner une zone..." />
                      </SelectTrigger>
                      <SelectContent>
                        {shippingZones.map((z) => (
                          <SelectItem key={z.id} value={z.id.toString()}>
                            {z.name} — {formatPrice(z.deliveryFee)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {fieldError("zoneId")}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="co-address">Adresse précise *</Label>
                    <Input id="co-address" value={form.address} onChange={set("address")} type="text" autoComplete="street-address" placeholder="Rue, quartier, point de repère..." aria-invalid={!!errors.address} />
                    {fieldError("address")}
                  </div>
                  {user && !addressId && (
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground sm:col-span-2">
                      <Checkbox checked={saveAddress} onCheckedChange={(v) => setSaveAddress(v === true)} />
                      <BookmarkPlus className="size-4 text-primary" /> Enregistrer cette adresse dans mon carnet
                    </label>
                  )}
                </CardContent>
              </Card>

              {/* 3. Paiement */}
              <Card>
                <StepHeader n={3} title="Paiement" text="Sélectionnez votre moyen de paiement." />
                <CardContent className="space-y-4">
                  <RadioGroup
                    value={form.paymentMethod}
                    onValueChange={(v) => setValue("paymentMethod", v)}
                    className="grid gap-3 sm:grid-cols-3"
                  >
                    {paymentOptions.map(({ id, label, icon: Icon, hint }) => {
                      const active = form.paymentMethod === id;
                      return (
                        <Label
                          key={id}
                          htmlFor={`pay-${id}`}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-lg border p-4 font-normal transition-colors hover:bg-muted/50",
                            active && "border-primary bg-secondary/60"
                          )}
                        >
                          <RadioGroupItem id={`pay-${id}`} value={id} className="mt-0.5" />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                              <Icon className="size-4 text-primary" /> {label}
                            </span>
                            <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
                          </span>
                        </Label>
                      );
                    })}
                  </RadioGroup>

                  <Alert>
                    <ShieldCheck />
                    <AlertDescription>
                      Vous serez redirigé vers FedaPay pour finaliser votre paiement en toute sécurité.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </div>

            {/* Récapitulatif */}
            <Card className="lg:sticky lg:top-[124px] lg:self-start">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Récapitulatif</CardTitle>
                <CardDescription>
                  {cart.items.reduce((s, i) => s + i.quantity, 0)} article(s)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
                  {cart.items.map((item) => {
                    const { key, product, quantity, color, packaging } = item;
                    return (
                    <li key={key} className="flex items-center gap-3">
                      <div className="size-12 shrink-0 overflow-hidden rounded-md border bg-muted">
                        <img src={product.images[0] || "/1-19.png"} alt={product.name} className="size-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm leading-snug">{product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Qté {quantity}
                          {color ? ` · ${color}` : ""}
                          {packaging ? ` · ${packaging.name}` : ""}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-medium">{formatPrice(unitPrice(item) * quantity)}</p>
                    </li>
                    );
                  })}
                </ul>

                <Separator />

                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Sous-total</dt>
                    <dd>{formatPrice(subtotal)}</dd>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between gap-4 font-medium text-primary">
                      <dt>Réduction{cart.promoCode ? ` (${cart.promoCode})` : ""}</dt>
                      <dd>-{formatPrice(discount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">Livraison{selectedZone ? ` · ${selectedZone.name}` : ""}</dt>
                    <dd>{form.zoneId ? formatPrice(deliveryFee) : "—"}</dd>
                  </div>
                </dl>

                <Separator />

                <div>
                  <div className="flex items-end justify-between gap-4">
                    <span className="text-sm text-muted-foreground">Total</span>
                    <span className="whitespace-nowrap text-2xl font-bold">{form.zoneId ? formatPrice(total) : "—"}</span>
                  </div>
                  {!form.zoneId && (
                    <p className="mt-1 text-right text-xs text-muted-foreground">Sélectionnez une zone pour voir le total.</p>
                  )}
                </div>

                <Button type="submit" size="xl" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" /> Redirection vers FedaPay...
                    </>
                  ) : (
                    <>
                      Confirmer et payer <ArrowRight />
                    </>
                  )}
                </Button>

                <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
                  <Lock className="size-3.5 shrink-0 text-primary" />
                  Paiement sécurisé SSL via FedaPay
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Barre d'action mobile, au-dessus de la navigation basse */}
          <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+64px)] z-40 border-t bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
            <div className="mx-auto flex max-w-xl items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="truncate font-bold">{form.zoneId ? formatPrice(total) : "Choisir une zone"}</p>
              </div>
              <Button type="submit" size="lg" disabled={loading}>
                {loading ? <Loader2 className="animate-spin" /> : <Lock />}
                {loading ? "Redirection..." : "Payer"}
              </Button>
            </div>
          </div>
        </form>
      </Container>
    </div>
  );
}
