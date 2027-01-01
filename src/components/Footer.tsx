import Link from "next/link";
import { Sparkle, Mail, Phone, MapPin } from "lucide-react";
import { siteConfig } from "@/site.config";
import { SocialIcon, SOCIAL_BRAND_COLORS, normalizePlatformKey } from "@/components/SocialIcon";
import { buildMapsUrl } from "@/lib/maps";
import { filterActiveNavLinks, splitCollectionsLinks, shortGenreLabel } from "@/lib/navLinks";
import FooterAccordionItem from "@/components/FooterAccordionItem";

export type FooterSocialLink = { platform: string; url: string; active?: boolean };
export type FooterNavLink = { href: string; label: string };

export default function Footer({
  brandName = siteConfig.brand.name,
  navLinks = siteConfig.navbar.links,
  socialLinks = [],
  email,
  phone,
  address,
  compact = false,
}: {
  brandName?: string;
  navLinks?: FooterNavLink[];
  socialLinks?: FooterSocialLink[];
  email?: string;
  phone?: string;
  address?: string;
  /** Pied de page réduit (blog) : réseaux, liens légaux et copyright. */
  compact?: boolean;
}) {
  const activeSocials = socialLinks.filter((s) => s.active !== false && s.url);
  const quickLinks = filterActiveNavLinks(
    navLinks.filter((l) => l.href !== "/" && l.href !== "/#contact" && l.href !== "/contact")
  );
  const { genreLinks, otherLinks } = splitCollectionsLinks(quickLinks);
  const boutiqueLink = otherLinks.find((l) => l.href === "/catalogue");
  const surMesureLink = otherLinks.find((l) => l.href === "/sur-mesure");
  const linkClass = "block py-1.5 text-[13px] text-[var(--foreground)]/75 hover:text-[var(--primary)]";

  if (compact) {
    return (
      <footer className="border-t-2 border-[#F4A300] bg-[#F8FCFA] px-4 py-3 text-center text-[11px] text-[var(--foreground)]/75">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          {activeSocials.map((s) => (
            <a key={s.platform} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.platform} style={{ color: SOCIAL_BRAND_COLORS[normalizePlatformKey(s.platform)] }} className="flex h-9 w-9 items-center justify-center">
              <SocialIcon platform={s.platform} className="h-4 w-4" />
            </a>
          ))}
          <Link href="/contact" className="py-2">Contact</Link>
          <Link href="/cgv" className="py-2">CGV</Link>
          <Link href="/rgpd" className="py-2">Confidentialité</Link>
          <Link href="/cookies" className="py-2">Cookies</Link>
        </div>
        <p>© {new Date().getFullYear()} {brandName}</p>
      </footer>
    );
  }

  return (
    <footer className="border-t-2 border-[#F4A300] bg-[#F8FCFA]">
      <div className="mx-auto max-w-7xl px-6 py-6 sm:px-6 sm:py-10">
        {/* Ligne du haut — monogramme + nom de marque à gauche, réseaux sociaux à droite. Plus
            de sous-titre ici (argent 925 / bijouterie d'homme) : c'est déjà dit ailleurs sur le
            site, et ça alourdissait un footer censé rester compact. */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={siteConfig.brand.logoUrl} alt={brandName} className="h-16 w-auto flex-shrink-0 object-contain" />
          {activeSocials.length > 0 && (
            <div className="flex flex-wrap items-center gap-3 pr-2">
              {activeSocials.map((s) => (
                <a
                  key={s.platform}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.platform}
                  style={{ color: SOCIAL_BRAND_COLORS[normalizePlatformKey(s.platform)] }}
                  className="flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-[var(--accent)] opacity-90 transition-opacity hover:opacity-100"
                >
                  <SocialIcon platform={s.platform} className="h-5 w-5" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Trois rubriques en accordéon — Navigation ouverte par défaut, les deux autres
            repliées. Chaque en-tête est un vrai <button>, animé en CSS pur (voir
            FooterAccordionItem), sans mesure de hauteur en JS. */}
        <div>
          <FooterAccordionItem title="Navigation" defaultOpen>
            {boutiqueLink && (
              <Link href={boutiqueLink.href} className={linkClass}>
                {boutiqueLink.label}
              </Link>
            )}
            {genreLinks.length > 0 && (
              <FooterAccordionItem title="Collections" level={1}>
                {genreLinks.map((l) => (
                  <Link key={l.href} href={l.href} className={linkClass}>
                    {shortGenreLabel(l.label)}
                  </Link>
                ))}
              </FooterAccordionItem>
            )}
            {surMesureLink && (
              <Link href={surMesureLink.href} className={linkClass}>
                {surMesureLink.label}
              </Link>
            )}
          </FooterAccordionItem>

          <FooterAccordionItem title="Informations légales">
            <Link href="/cgv" className={linkClass}>
              Conditions générales de vente
            </Link>
            <Link href="/rgpd" className={linkClass}>
              Confidentialité (RGPD)
            </Link>
            <Link href="/cookies" className={linkClass}>
              Cookies
            </Link>
          </FooterAccordionItem>

          {(email || phone || address) && (
            <FooterAccordionItem title="Contact">
              <div id="contact" className="scroll-mt-24 space-y-2.5 pt-0.5">
                {email && (
                  <a href={`mailto:${email}`} className="flex items-center gap-2 text-[13px] text-[var(--foreground)]/75 hover:text-[var(--primary)]">
                    <Mail className="h-4 w-4 flex-shrink-0 text-[var(--primary)]" />
                    <span>{email}</span>
                  </a>
                )}
                {phone && (
                  <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-2 text-[13px] text-[var(--foreground)]/75 hover:text-[var(--primary)]">
                    <Phone className="h-4 w-4 flex-shrink-0 text-[var(--primary)]" />
                    <span>{phone}</span>
                  </a>
                )}
                {address && (
                  <div className="flex items-start gap-2 text-[13px] text-[var(--foreground)]/75">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-[var(--primary)]" />
                    <span>
                      {address}{" "}
                      <a
                        href={buildMapsUrl(address)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="whitespace-nowrap text-[var(--primary)] hover:underline"
                      >
                        · Voir sur Google Maps
                      </a>
                    </span>
                  </div>
                )}
              </div>
            </FooterAccordionItem>
          )}
        </div>
      </div>

      {/* Badge de confiance — une seule ligne, plus de mentions livraison/paiement. */}
      <div className="border-t border-[var(--accent)] px-6 py-3">
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[var(--foreground)]/60">
          <Sparkle className="h-3.5 w-3.5 text-[var(--primary)]" /> Bijoux en or et argent
        </p>
      </div>

      <div className="border-t border-[#F2D48F] bg-[#FFE3A3] py-4 text-center text-[11px] text-[var(--foreground)]">
        <p>© {new Date().getFullYear()} {brandName} — Tous droits réservés</p>
      </div>
    </footer>
  );
}
