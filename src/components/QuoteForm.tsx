"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/app/components/ui/select";

const BUDGETS = ["Moins de 5 000 F / personne", "5 000 – 15 000 F / personne", "15 000 – 30 000 F / personne", "Plus de 30 000 F / personne"];
const OCCASIONS = ["Fêtes de fin d'année", "Séminaire ou événement", "Cadeaux clients", "Récompense des équipes", "Anniversaire d'entreprise", "Autre"];

const EMPTY = { company: "", contactName: "", email: "", phone: "", quantity: "", budget: "", occasion: "", deadline: "", message: "" };

// Formulaire de demande de devis (commandes en quantité).
export default function QuoteForm() {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company.trim() || !form.contactName.trim() || !form.phone.trim() || !form.message.trim()) {
      toast.error("Merci de remplir les champs marqués d'un astérisque.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      toast.error("L'adresse e-mail est invalide.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, quantity: form.quantity ? Number(form.quantity) : null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSent(true);
      setForm(EMPTY);
    } catch (err) {
      toast.error((err as Error).message || "La demande n'a pas pu être envoyée.");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center rounded-2xl border bg-card p-8 text-center shadow-sm">
        <span className="grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-7" />
        </span>
        <p className="mt-4 text-lg font-bold">Demande envoyée !</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">Notre équipe vous recontacte sous 24 h ouvrées avec une proposition adaptée.</p>
        <Button variant="outline" className="mt-5" onClick={() => setSent(false)}>Faire une autre demande</Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:grid-cols-2 md:p-7">
      <div className="space-y-1 sm:col-span-2">
        <p className="text-lg font-bold">Demander un devis</p>
        <p className="text-sm text-muted-foreground">Réponse sous 24 h ouvrées, sans engagement.</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="q-company">Entreprise *</Label>
        <Input id="q-company" value={form.company} onChange={set("company")} maxLength={120} autoComplete="organization" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="q-name">Votre nom *</Label>
        <Input id="q-name" value={form.contactName} onChange={set("contactName")} maxLength={100} autoComplete="name" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="q-email">E-mail *</Label>
        <Input id="q-email" type="email" value={form.email} onChange={set("email")} autoComplete="email" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="q-phone">Téléphone *</Label>
        <Input id="q-phone" type="tel" value={form.phone} onChange={set("phone")} placeholder="+229 97 00 00 00" autoComplete="tel" />
      </div>
      <div className="space-y-2">
        <Label>Occasion</Label>
        <Select value={form.occasion} onValueChange={(v) => setForm({ ...form, occasion: v })}>
          <SelectTrigger className="w-full"><SelectValue placeholder="Choisir…" /></SelectTrigger>
          <SelectContent>{OCCASIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="q-qty">Nombre de cadeaux</Label>
        <Input id="q-qty" type="number" min={1} max={100000} value={form.quantity} onChange={set("quantity")} placeholder="Ex : 50" />
      </div>
      <div className="space-y-2">
        <Label>Budget</Label>
        <Select value={form.budget} onValueChange={(v) => setForm({ ...form, budget: v })}>
          <SelectTrigger className="w-full"><SelectValue placeholder="Choisir…" /></SelectTrigger>
          <SelectContent>{BUDGETS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="q-deadline">Date souhaitée</Label>
        <Input id="q-deadline" value={form.deadline} onChange={set("deadline")} placeholder="Ex : 15 décembre" maxLength={60} />
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="q-message">Votre projet *</Label>
        <Textarea id="q-message" value={form.message} onChange={set("message")} rows={4} maxLength={3000} className="resize-none" placeholder="Types de cadeaux, logo à intégrer, livraison à plusieurs adresses…" />
      </div>
      <Button type="submit" variant="sun" size="lg" className="sm:col-span-2" disabled={sending}>
        {sending ? <Loader2 className="animate-spin" /> : <Send />} Envoyer ma demande
      </Button>
    </form>
  );
}
