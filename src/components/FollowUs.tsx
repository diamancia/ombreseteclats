import { SocialIcon, SOCIAL_BRAND_COLORS, normalizePlatformKey } from "@/components/SocialIcon";

type SocialLink = { platform: string; url: string; active?: boolean };

// Boutons "Suivez-nous" cliquables vers chaque réseau configuré dans Paramètres (SocialLinksEditor)
// — pas de liste figée (Instagram/TikTok/Facebook/LinkedIn…) : tout réseau actif avec un lien
// renseigné apparaît automatiquement ici, cohérent avec le reste du site.
export default function FollowUs({ socialLinks = [] }: { socialLinks?: SocialLink[] }) {
  const active = socialLinks.filter((s) => s.active !== false && s.url);
  if (active.length === 0) return null;

  return (
    <div className="mt-10 rounded-lg bg-[var(--gold-pale)] p-6 text-center">
      <p className="mb-4 font-serif text-lg">Suivez-nous sur les réseaux sociaux</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {active.map((s, i) => {
          const key = normalizePlatformKey(s.platform);
          const color = SOCIAL_BRAND_COLORS[key];
          return (
            <a
              key={i}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm transition-transform hover:scale-110"
              style={color ? { color } : undefined}
              aria-label={`Suivre sur ${s.platform}`}
            >
              <SocialIcon platform={s.platform} className="h-5 w-5" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
