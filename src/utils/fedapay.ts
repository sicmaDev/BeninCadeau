// FedaPay attend le numéro local (sans indicatif) : le pays est déjà donné à part ("BJ").
// "+229 01 63 90 40 00" → "0163904000". Un numéro inutilisable n'est pas envoyé,
// pour ne pas bloquer la création du paiement.
export function fedapayPhone(raw: string | null | undefined) {
  let digits = (raw || "").replace(/\D/g, "");
  if (digits.startsWith("00229")) digits = digits.slice(5);
  else if (digits.startsWith("229") && digits.length > 10) digits = digits.slice(3);
  if (digits.length < 8 || digits.length > 10) return undefined;
  return { number: digits, country: "BJ" };
}

// Configuration FedaPay (clé secrète + URL de l'API sandbox ou production).
// Renvoie null si la clé n'est pas renseignée.
export function fedapayConfig() {
  const secret = process.env.FEDAPAY_SECRET_KEY?.trim();
  if (!secret || secret.includes("remplacez_par") || secret.includes("remplacer-par")) return null;
  const isSandbox = secret.includes("sandbox") || secret.startsWith("sk_sandbox_");
  return {
    secret,
    apiUrl: isSandbox ? "https://sandbox-api.fedapay.com/v1" : "https://api.fedapay.com/v1",
  };
}

// Libellé posé sur chaque transaction FedaPay : il relie la transaction à la commande.
export function fedapayDescription(orderNumber: string) {
  return `Commande Bénin Cadeau ${orderNumber}`;
}

// URL publique du site pour le retour après paiement : NEXT_PUBLIC_SITE_URL en priorité.
export function siteOrigin(req: Request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && !configured.includes("votre-domaine")) return configured.replace(/\/+$/, "");
  return req.headers.get("origin") || new URL(req.url).origin;
}

export type FedapayTransaction = {
  id: string;
  status: string;
  amount: number;
  description: string;
};

// Interroge FedaPay (source de vérité) pour connaître l'état réel d'une transaction.
// L'identifiant doit être numérique : jamais de valeur libre dans l'URL de l'API.
export async function fetchFedapayTransaction(rawId: unknown): Promise<FedapayTransaction | null> {
  const config = fedapayConfig();
  const id = String(rawId ?? "").trim();
  if (!config || !/^\d{1,20}$/.test(id)) return null;

  const res = await fetch(`${config.apiUrl}/transactions/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${config.secret}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
  if (!res.ok) return null;

  const data = await res.json();
  const tx = data["v1/transaction"] || data.transaction;
  if (!tx) return null;
  return {
    id: String(tx.id ?? id),
    status: String(tx.status ?? ""),
    amount: Number(tx.amount),
    description: String(tx.description ?? ""),
  };
}

export const FEDAPAY_PAID_STATUSES = ["approved", "transferred"];

// Une transaction ne vaut paiement d'une commande que si elle a été créée pour
// cette commande (libellé) et pour son montant exact.
export function transactionMatchesOrder(
  tx: FedapayTransaction,
  order: { orderNumber: string; totalAmount: number }
) {
  return tx.description === fedapayDescription(order.orderNumber) && tx.amount === order.totalAmount;
}
