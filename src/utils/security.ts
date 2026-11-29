// Petits utilitaires de sécurité partagés par les routes API.

// ---------------------------------------------------------------------------
// Limiteur de débit en mémoire (fenêtre fixe).
// Suffisant pour une instance unique ; en multi-instances, passer à Redis.
// ---------------------------------------------------------------------------
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
let lastSweep = Date.now();

function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/**
 * Compte une tentative pour `key`. Renvoie `ok: false` si la limite est dépassée
 * sur la fenêtre, avec le nombre de secondes avant la prochaine tentative possible.
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  sweep(now);
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  return {
    ok: bucket.count <= limit,
    retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  };
}

/** Remet un compteur à zéro (ex. après une connexion réussie). */
export function resetRateLimit(key: string) {
  buckets.delete(key);
}

/** Adresse IP du client (derrière un proxy de confiance qui pose X-Forwarded-For). */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip')?.trim() || 'inconnu';
}

/** Réponse 429 standard. */
export function tooManyRequests(retryAfter: number) {
  return Response.json(
    { error: 'Trop de tentatives. Veuillez réessayer dans quelques minutes.' },
    { status: 429, headers: { 'Retry-After': String(retryAfter) } }
  );
}

// ---------------------------------------------------------------------------
// Validation / nettoyage des entrées
// ---------------------------------------------------------------------------
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function isValidEmail(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 254 && EMAIL_RE.test(value.trim());
}

/** Chaîne nettoyée et tronquée, ou '' si la valeur n'est pas une chaîne. */
export function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

/** Supprime les retours à la ligne (en-têtes d'e-mail, sujets). */
export function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ');
}

/** Échappe le HTML pour insérer une donnée utilisateur dans un e-mail. */
export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ---------------------------------------------------------------------------
// Masquage des données personnelles (pages accessibles avec un simple numéro de commande)
// ---------------------------------------------------------------------------
export function maskName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  const [first, ...rest] = parts;
  return [first, ...rest.map((p) => `${p.charAt(0).toUpperCase()}.`)].join(' ');
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return '***';
  return `${local.charAt(0)}***@${domain}`;
}

/** Garde le début de l'adresse (quartier / ville) et masque le reste. */
export function maskAddress(address: string): string {
  const trimmed = address.trim();
  const firstPart = trimmed.split(/[,\n]/)[0].trim();
  const visible = firstPart.length > 24 ? `${firstPart.slice(0, 24)}…` : firstPart;
  return trimmed.length > visible.length ? `${visible}, ***` : visible;
}
