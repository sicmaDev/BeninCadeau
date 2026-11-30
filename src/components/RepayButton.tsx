"use client";

import { useState, type ComponentProps } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/app/components/ui/button";

interface RepayButtonProps {
  orderNumber: string;
  className?: string;
  text?: string;
  size?: ComponentProps<typeof Button>["size"];
  variant?: ComponentProps<typeof Button>["variant"];
}

export default function RepayButton({
  orderNumber,
  className = "",
  text = "Finaliser mon paiement sur FedaPay",
  size = "lg",
  variant = "default",
}: RepayButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleRepay = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders/repay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber }),
      });

      const data = await res.json();
      if (res.ok && data.checkoutUrl) {
        toast.loading("Redirection vers FedaPay...");
        window.location.href = data.checkoutUrl;
      } else {
        toast.error(data.error || "Impossible d'initier le paiement.");
        setLoading(false);
      }
    } catch (err) {
      toast.error("Erreur de connexion. Veuillez réessayer.");
      setLoading(false);
    }
  };

  return (
    <Button type="button" onClick={handleRepay} disabled={loading} size={size} variant={variant} className={className}>
      {loading ? (
        <>
          <Loader2 className="animate-spin" />
          Redirection vers FedaPay...
        </>
      ) : (
        <>
          <CreditCard />
          {text}
        </>
      )}
    </Button>
  );
}
