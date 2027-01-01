// Identifiants des régies publicitaires (Paramètres > Publicité & traceurs). Ils sont publics par
// nature, mais insérés dans des scripts : tout ce qui n'a pas le bon format est ignoré.
export type MarketingIds = { meta?: string; tiktok?: string; snapchat?: string; pinterest?: string; google?: string; googleAds?: string };

export const MARKETING_FIELDS: { key: keyof MarketingIds; label: string; hint: string; re: RegExp }[] = [
  { key: "meta", label: "Meta (Facebook et Instagram) : ID du pixel", hint: "Uniquement des chiffres, ex. 123456789012345", re: /^\d{5,20}$/ },
  { key: "tiktok", label: "TikTok : ID du pixel", hint: "Lettres majuscules et chiffres, ex. C4ABCDEF1234567890", re: /^[A-Z0-9]{10,32}$/ },
  { key: "snapchat", label: "Snapchat : ID du pixel", hint: "ex. 1a2b3c4d-1234-1234-1234-1a2b3c4d5e6f", re: /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i },
  { key: "pinterest", label: "Pinterest : ID de la balise", hint: "Uniquement des chiffres, ex. 2612345678901", re: /^\d{5,20}$/ },
  { key: "google", label: "Google Analytics : ID de mesure", hint: "ex. G-ABC123DEF4", re: /^G-[A-Z0-9]{4,15}$/ },
  { key: "googleAds", label: "Google Ads : conversion « commande »", hint: "ex. AW-123456789/AbCdEfGhIjK", re: /^AW-\d{5,15}\/[\w-]{5,40}$/ },
];

export function cleanMarketing(v: any): MarketingIds {
  const out: MarketingIds = {};
  for (const f of MARKETING_FIELDS) {
    const s = String(v?.[f.key] || "").trim();
    if (f.re.test(s)) out[f.key] = s;
  }
  return out;
}
