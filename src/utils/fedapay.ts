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
