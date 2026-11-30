"use client";

import { useEffect, useState } from "react";
import { BookMarked, Loader2, MapPin, Pencil, Phone, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/app/components/ui/dialog";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";
import { Badge } from "@/app/components/ui/badge";

interface Address {
  id: number;
  label: string;
  recipientName: string;
  phone: string;
  address: string;
  shippingZoneId: number | null;
  isDefault: boolean;
}
interface Zone {
  id: number;
  name: string;
}

const EMPTY = { label: "", recipientName: "", phone: "", address: "", shippingZoneId: "", isDefault: false };

// Carnet d'adresses de l'espace client : plusieurs adresses, une par défaut pour le paiement.
export default function AddressBook({ defaultName, defaultPhone }: { defaultName: string; defaultPhone: string }) {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () =>
    fetch("/api/addresses")
      .then((r) => (r.ok ? r.json() : { addresses: [] }))
      .then((d) => setAddresses(d.addresses || []))
      .catch(() => setAddresses([]));

  useEffect(() => {
    load();
    fetch("/api/shipping-zones")
      .then((r) => r.json())
      .then((d) => setZones(d.zones || []))
      .catch(() => {});
  }, []);

  const open = (a?: Address) => {
    setEditing(a ? a.id : "new");
    setForm(
      a
        ? { label: a.label, recipientName: a.recipientName, phone: a.phone, address: a.address, shippingZoneId: a.shippingZoneId?.toString() || "", isDefault: a.isDefault }
        : { ...EMPTY, recipientName: defaultName, phone: defaultPhone, isDefault: !addresses?.length }
    );
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.recipientName.trim() || !form.phone.trim() || !form.address.trim()) {
      toast.error("Nom, téléphone et adresse sont requis.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/addresses", {
        method: editing === "new" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editing !== "new" ? { id: editing } : {}),
          ...form,
          label: form.label.trim() || "Adresse",
          shippingZoneId: form.shippingZoneId ? Number(form.shippingZoneId) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Adresse enregistrée.");
      setEditing(null);
      load();
    } catch (err) {
      toast.error((err as Error).message || "L'adresse n'a pas pu être enregistrée.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    const res = await fetch(`/api/addresses?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.info("Adresse supprimée.");
      load();
    } else toast.error("Suppression impossible.");
  };

  const makeDefault = async (a: Address) => {
    await fetch("/api/addresses", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...a, isDefault: true }),
    });
    load();
  };

  const zoneName = (id: number | null) => zones.find((z) => z.id === id)?.name;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <BookMarked className="size-5 text-primary" /> Carnet d&apos;adresses
          </CardTitle>
          <CardDescription>Vos adresses de livraison, à choisir en un clic au moment de commander.</CardDescription>
        </div>
        <Button size="sm" variant="outline" className="shrink-0" onClick={() => open()}>
          <Plus /> <span className="max-sm:hidden">Ajouter</span>
        </Button>
      </CardHeader>
      <CardContent>
        {addresses === null ? (
          <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" />
        ) : addresses.length === 0 ? (
          <p className="rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">
            Aucune adresse enregistrée. Ajoutez celle de la maison, du bureau ou d&apos;un proche.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {addresses.map((a) => (
              <li key={a.id} className="flex flex-col rounded-xl border p-4">
                <div className="flex items-center gap-2">
                  <p className="font-semibold">{a.label}</p>
                  {a.isDefault && <Badge className="border-0 bg-sun-soft text-ink">Par défaut</Badge>}
                </div>
                <p className="mt-2 text-sm">{a.recipientName}</p>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Phone className="size-3.5" /> {a.phone}</p>
                <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="mt-0.5 size-3.5 shrink-0" />
                  <span>{a.address}{zoneName(a.shippingZoneId) ? ` · ${zoneName(a.shippingZoneId)}` : ""}</span>
                </p>
                <div className="mt-3 flex gap-1 border-t pt-3">
                  <Button size="sm" variant="ghost" onClick={() => open(a)}><Pencil /> Modifier</Button>
                  {!a.isDefault && (
                    <Button size="sm" variant="ghost" onClick={() => makeDefault(a)}><Star /> Par défaut</Button>
                  )}
                  <Button size="icon" variant="ghost" className="ml-auto size-8 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => remove(a.id)} aria-label="Supprimer">
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <Dialog open={editing !== null} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Nouvelle adresse" : "Modifier l'adresse"}</DialogTitle>
            <DialogDescription>Elle vous sera proposée à l&apos;étape de livraison.</DialogDescription>
          </DialogHeader>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="ad-label">Nom de l&apos;adresse</Label>
              <Input id="ad-label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Maison, Bureau, Maman…" maxLength={40} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ad-name">Destinataire *</Label>
              <Input id="ad-name" value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ad-phone">Téléphone *</Label>
              <Input id="ad-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} type="tel" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Zone de livraison</Label>
              <Select value={form.shippingZoneId} onValueChange={(v) => setForm({ ...form, shippingZoneId: v })}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Choisir une zone…" /></SelectTrigger>
                <SelectContent>
                  {zones.map((z) => <SelectItem key={z.id} value={z.id.toString()}>{z.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="ad-address">Adresse précise *</Label>
              <Input id="ad-address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Rue, quartier, point de repère…" />
            </div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <Checkbox checked={form.isDefault} onCheckedChange={(v) => setForm({ ...form, isDefault: v === true })} /> Adresse par défaut
            </label>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Annuler</Button>
              <Button type="submit" disabled={saving}>{saving && <Loader2 className="animate-spin" />} Enregistrer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
