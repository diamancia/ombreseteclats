import { db, throwIfError } from "./client";

// Ligne unique à id fixe (voir supabase/migrations/0001_init.sql) — remplace la convention
// Mongoose "premier document trouvé" par une vraie contrainte de singleton.
export const SETTINGS_ID = "00000000-0000-0000-0000-000000000001";

export type Settings = {
  _id: string;
  brandName?: string | null;
  brandTagline?: string | null;
  heroTitle?: string | null;
  heroSubtitle?: string | null;
  heroImageUrl?: string | null;
  heroSlides: { imageUrl: string; ctaLabel?: string; ctaLink?: string; ctaAlign?: "left" | "center" | "right" }[];
  heroSlidesEnabled: boolean;
  heroSlidesIntervalMs: number;
  // Boutons sous le titre du Hero (ex. "Découvrir les collections", "Pièce sur-mesure") —
  // éditables depuis l'admin au lieu d'être codés en dur dans page.tsx.
  heroButtons: { label: string; href: string }[];
  email?: string | null;
  phone?: string | null;
  zone?: string | null;
  address?: string | null;
  adminPassword: string;
  slots: string[];
  openWeekdays: number[];
  closedDates: string[];
  minDelay?: number | null;
  about?: string | null;
  cgv?: string | null;
  rgpd?: string | null;
  cookiesPolicy?: string | null;
  socialAutoPublish: boolean;
  navLinks: { href: string; label: string }[];
  socialLinks: { platform: string; url: string; active?: boolean; showInHeader?: boolean }[];
  announcements: any[];
  categoryBubbles: { label: string; href: string; imageUrl?: string }[];
  // Cartes de la vitrine "Diamants & Pierres Naturelles" (accueil, au-dessus des avis) —
  // sous-catégories de la famille "Pierres naturelles", éditables depuis l'admin.
  gemCards: { title: string; href: string; imageUrl?: string }[];
  // Absent tant que la migration 0008 n'est pas exécutée.
  blogConfig?: Record<string, any>;
  bannerEnabled: boolean;
  bannerType: "photo" | "video";
  bannerSize: "compacte" | "standard" | "pleine";
  bannerUrl?: string | null;
  bannerLink?: string | null;
  moduleFlags: Record<string, boolean>;
  metalTypes: { key: string; label: string }[];
  goldColors: { key: string; label: string; hex: string }[];
  // Absent tant que la migration 0010 n'est pas exécutée.
  stoneTypes?: { key: string; label: string; icon?: string }[];
  // Identifiants des traceurs publicitaires — absent tant que la migration 0011 n'est pas exécutée.
  marketing?: Record<string, string>;
  chainLengthPricing: { refCm: number; pricePerCm: number };
  createdAt: string;
  updatedAt: string;
};

function fromDbSettings(row: any): Settings {
  return {
    _id: row.id,
    brandName: row.brand_name,
    brandTagline: row.brand_tagline,
    heroTitle: row.hero_title,
    heroSubtitle: row.hero_subtitle,
    heroImageUrl: row.hero_image_url,
    heroSlides: row.hero_slides || [],
    heroSlidesEnabled: row.hero_slides_enabled ?? true,
    heroSlidesIntervalMs: row.hero_slides_interval_ms ?? 5000,
    heroButtons: row.hero_buttons || [],
    email: row.email,
    phone: row.phone,
    zone: row.zone,
    address: row.address,
    adminPassword: row.admin_password,
    slots: row.slots || [],
    openWeekdays: row.open_weekdays || [],
    closedDates: row.closed_dates || [],
    minDelay: row.min_delay,
    about: row.about,
    cgv: row.cgv,
    rgpd: row.rgpd,
    cookiesPolicy: row.cookies_policy,
    socialAutoPublish: row.social_auto_publish,
    navLinks: row.nav_links || [],
    socialLinks: row.social_links || [],
    announcements: row.announcements || [],
    categoryBubbles: row.category_bubbles || [],
    gemCards: row.gem_cards || [],
    ...(row.blog_config !== undefined ? { blogConfig: row.blog_config } : {}),
    bannerEnabled: row.banner_enabled,
    bannerType: row.banner_type,
    bannerSize: row.banner_size,
    bannerUrl: row.banner_url,
    bannerLink: row.banner_link,
    // Ancien Settings.moduleFlags (type Map + toObject/toJSON flattenMaps côté Mongoose) —
    // jsonb est déjà un objet plain ici, le flattening manuel n'est plus nécessaire.
    moduleFlags: row.module_flags || {},
    metalTypes: row.metal_types || [],
    goldColors: row.gold_colors || [],
    ...(row.stone_types !== undefined ? { stoneTypes: row.stone_types || [] } : {}),
    ...(row.marketing !== undefined ? { marketing: row.marketing || {} } : {}),
    chainLengthPricing: row.chain_length_pricing || { refCm: 40, pricePerCm: 5 },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const FIELD_MAP: Record<string, string> = {
  brandName: "brand_name",
  brandTagline: "brand_tagline",
  heroTitle: "hero_title",
  heroSubtitle: "hero_subtitle",
  heroImageUrl: "hero_image_url",
  heroSlides: "hero_slides",
  heroSlidesEnabled: "hero_slides_enabled",
  heroSlidesIntervalMs: "hero_slides_interval_ms",
  heroButtons: "hero_buttons",
  adminPassword: "admin_password",
  openWeekdays: "open_weekdays",
  closedDates: "closed_dates",
  minDelay: "min_delay",
  cookiesPolicy: "cookies_policy",
  socialAutoPublish: "social_auto_publish",
  navLinks: "nav_links",
  socialLinks: "social_links",
  categoryBubbles: "category_bubbles",
  gemCards: "gem_cards",
  blogConfig: "blog_config",
  bannerEnabled: "banner_enabled",
  bannerType: "banner_type",
  bannerSize: "banner_size",
  bannerUrl: "banner_url",
  bannerLink: "banner_link",
  moduleFlags: "module_flags",
  metalTypes: "metal_types",
  goldColors: "gold_colors",
  stoneTypes: "stone_types",
  chainLengthPricing: "chain_length_pricing",
};
function toDbSettings(patch: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (key === "_id" || key === "createdAt" || key === "updatedAt") continue;
    out[FIELD_MAP[key] || key] = value;
  }
  return out;
}

export async function getSettings(): Promise<Settings | null> {
  const { data, error } = await db().from("settings").select("*").eq("id", SETTINGS_ID).maybeSingle();
  if (error) throw error;
  return data ? fromDbSettings(data) : null;
}

// Équivalent de Settings.findOneAndUpdate({}, updates, {upsert:true}) — mais aussi du
// Settings.create({...}) initial du seed, puisque la ligne singleton existe ou non selon
// l'état de la base.
export async function upsertSettings(patch: Record<string, any>): Promise<Settings> {
  const row = throwIfError(
    await db()
      .from("settings")
      .upsert({ id: SETTINGS_ID, ...toDbSettings(patch) }, { onConflict: "id" })
      .select("*")
      .single()
  );
  return fromDbSettings(row);
}
