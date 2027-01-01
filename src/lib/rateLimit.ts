import { NextRequest } from "next/server";

// Limiteur en mémoire, par instance serveur — suffisant pour freiner le bruteforce/spam sur un
// site de cette taille (pas de Redis à opérer) ; une limite volontairement se réinitialise si
// l'instance redémarre (cold start serverless), ce qui est une dégradation acceptable ici, pas
// une faille : l'objectif est de ralentir un attaquant, pas de garantir un plafond absolu.
const buckets = new Map<string, { count: number; resetAt: number }>();

// Purge périodique pour ne pas accumuler indéfiniment des entrées expirées en mémoire.
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}, 5 * 60 * 1000).unref?.();

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

/**
 * Retourne `true` si la requête doit être bloquée (quota dépassé) pour cette combinaison
 * `scope` (ex. "login", "blog-comment") + IP du client, sur une fenêtre glissante de
 * `windowMs` millisecondes.
 */
export function isRateLimited(req: NextRequest, scope: string, limit: number, windowMs: number): boolean {
  const key = `${scope}:${clientIp(req)}`;
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}
