"use client";

import { useState, type ComponentProps } from "react";
import { Copy, Check } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/app/components/ui/button";

interface CopyOrderNumberButtonProps {
  orderNumber: string;
  className?: string;
  size?: ComponentProps<typeof Button>["size"];
}

export default function CopyOrderNumberButton({ orderNumber, className = "", size = "sm" }: CopyOrderNumberButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopied(true);
      toast.success("Numéro de commande copié dans le presse-papier !");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Impossible de copier le code.");
    }
  };

  return (
    <Button
      onClick={handleCopy}
      type="button"
      variant="outline"
      size={size}
      title="Copier le numéro de commande"
      className={className}
    >
      {copied ? (
        <>
          <Check className="text-primary" />
          Copié !
        </>
      ) : (
        <>
          <Copy />
          Copier
        </>
      )}
    </Button>
  );
}
