import { siteConfig } from "@/site.config";

export const storageKey = (suffix: string) => `${siteConfig.brand.storagePrefix}_${suffix}`;

export const TOKEN_KEY = storageKey("token");
export const CART_KEY = storageKey("cart");
// v2 : le choix est redemandé depuis l'ajout des traceurs publicitaires, car l'ancien bandeau
// annonçait qu'il n'y en avait aucun.
export const COOKIE_KEY = storageKey("cookie_consent_v2");
export const CONSENT_EVENT = "oe-consent";
export const USER_KEY = storageKey("user");
