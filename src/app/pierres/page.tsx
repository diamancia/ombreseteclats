import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Cart from "@/components/Cart";
import ContactButton from "@/components/ContactButton";
import { getSettings } from "@/lib/db";
import { STONE_TYPES, STONE_TYPE_LABELS } from "@/lib/stones";
import { siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";

// Image réelle par espèce — complétée au fur et à mesure que les photos sont fournies.
// Sans entrée ici, la tuile retombe sur la première lettre (même repli que CategoryBubbles).
const STONE_IMAGES: Partial<Record<(typeof STONE_TYPES)[number], string>> = {
  rubis: "/stones/rubis.jpg",
  saphir: "/stones/saphir.jpg",
  diamant: "/diamants.png",
};

export default async function PierresPage() {
  const settings = await getSettings();
  const settingsAny = (settings || {}) as any;

  return (
    <>
      <Navbar
        brandName={settingsAny.brandName}
        navLinks={settingsAny.navLinks}
        announcements={settingsAny.announcements}
        socialLinks={settingsAny.socialLinks}
        address={settingsAny.address}
        categoryBubbles={settingsAny.categoryBubbles}
      />
      <Cart />
      <main className="min-h-screen bg-[var(--background)] py-10">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mb-10 flex flex-col items-center text-center">
            <h1 className="font-serif text-5xl tracking-wider">NOS PIERRES NATURELLES</h1>
            <div className="mt-3 h-px w-16 bg-[var(--primary)]" />
            <p className="mt-4 max-w-xl text-sm text-[var(--foreground)]/70">
              Choisissez une pierre pour découvrir les pièces disponibles dans cette espèce.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-4">
            {STONE_TYPES.map((type) => {
              const imageUrl = STONE_IMAGES[type];
              return (
                <Link
                  key={type}
                  href={`/catalogue?espece=${type}`}
                  className="group flex flex-col items-center gap-3"
                >
                  <div className="h-28 w-28 overflow-hidden rounded-full bg-[var(--muted)] ring-1 ring-[var(--accent)] transition-transform group-hover:scale-105 sm:h-32 sm:w-32">
                    {imageUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={imageUrl} alt={STONE_TYPE_LABELS[type]} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-serif text-3xl text-[var(--primary)]/60">
                        {STONE_TYPE_LABELS[type][0]}
                      </div>
                    )}
                  </div>
                  <span className="text-center text-xs font-medium uppercase tracking-wide text-[var(--foreground)]/80 group-hover:text-[var(--primary)]">
                    {STONE_TYPE_LABELS[type]}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <Footer
        brandName={settingsAny.brandName}
        navLinks={settingsAny.navLinks}
        socialLinks={settingsAny.socialLinks}
        email={settingsAny.email}
        phone={settingsAny.phone}
        address={settingsAny.address}
      />
      {siteConfig.features.whatsappButton && <ContactButton phone={settingsAny.phone} />}
    </>
  );
}
