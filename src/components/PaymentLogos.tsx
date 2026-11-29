import { cn } from "@/app/components/ui/utils";

const LOGOS = [
  { src: "/payments/mtn-momo.svg", alt: "MTN Mobile Money" },
  { src: "/payments/moov-money.png", alt: "Moov Money" },
  { src: "/payments/visa.svg", alt: "Visa" },
  { src: "/payments/mastercard.svg", alt: "Mastercard" },
];

// Logos officiels des moyens de paiement acceptés (paiement traité par FedaPay).
export default function PaymentLogos({ className, withFedapay = false }: { className?: string; withFedapay?: boolean }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {withFedapay && (
        <span className="grid h-9 place-items-center rounded-lg bg-white px-2.5 shadow-sm ring-1 ring-black/5">
          <img src="/payments/fedapay.svg" alt="FedaPay" className="h-4 w-auto" />
        </span>
      )}
      {LOGOS.map((l) => (
        <span key={l.alt} className="grid h-10 w-16 place-items-center rounded-lg bg-white px-1 shadow-sm ring-1 ring-black/5">
          <img src={l.src} alt={l.alt} title={l.alt} className="max-h-8 max-w-full object-contain" />
        </span>
      ))}
    </div>
  );
}
