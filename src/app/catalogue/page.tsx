import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Cart from "@/components/Cart";
import ContactButton from "@/components/ContactButton";
import { listProducts, listBestSellerProducts, listCategories, getSettings } from "@/lib/db";
import { DEFAULT_METAL_TYPES } from "@/lib/metals";
import { isStoneNature, DEFAULT_STONE_OPTIONS } from "@/lib/stones";
import BoutiqueBrowser from "@/components/BoutiqueBrowser";
import { siteConfig } from "@/site.config";

export const dynamic = "force-dynamic";

async function loadData(bestsellerMode: boolean) {
  const [products, categories, settings] = await Promise.all([
    bestsellerMode ? listBestSellerProducts(24) : listProducts(),
    listCategories({ activeOnly: true }),
    getSettings(),
  ]);
  return { products, categories, settings: (settings || {}) as any };
}

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; genre?: string; metal?: string; pierre?: string; espece?: string; min?: string; max?: string; bestseller?: string; promo?: string; new?: string }>;
}) {
  const sp = await searchParams;
  const bestsellerMode = sp.bestseller === "1";
  const { products, categories, settings } = await loadData(bestsellerMode);
  const metalTypes = settings.metalTypes?.length ? settings.metalTypes : DEFAULT_METAL_TYPES;
  const initial = {
    cat: sp.cat,
    genre: sp.genre,
    metal: sp.metal,
    pierre: isStoneNature(sp.pierre) ? sp.pierre : undefined,
    espece: sp.espece || undefined,
    min: Number(sp.min) || undefined,
    max: Number(sp.max) || undefined,
    promo: sp.promo === "1",
    isNew: sp.new === "1",
    bestseller: bestsellerMode,
  };

  return (
    <>
      <Navbar
        brandName={settings.brandName}
        navLinks={settings.navLinks}
        announcements={settings.announcements}
        socialLinks={settings.socialLinks}
        address={settings.address}
        showShopRows={false}
      />
      <Cart />
      <main className="min-h-screen bg-[#F8FCFA] py-4">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-4 flex flex-col items-center">
            <h1 className="font-serif text-[length:clamp(28px,9vw,36px)] uppercase tracking-wider" style={{ fontWeight: 700 }}>
              Boutique
            </h1>
            <div className="mt-1.5 h-px w-14 bg-[var(--primary)]" />
          </div>

          <BoutiqueBrowser
            key={JSON.stringify(initial)}
            products={products}
            categories={categories}
            metalTypes={metalTypes}
            stoneOptions={settings.stoneTypes?.length ? settings.stoneTypes : DEFAULT_STONE_OPTIONS}
            initial={initial}
          />
        </div>
      </main>
      <Footer brandName={settings.brandName} navLinks={settings.navLinks} socialLinks={settings.socialLinks} email={settings.email} phone={settings.phone} address={settings.address} />
      {siteConfig.features.whatsappButton && <ContactButton phone={settings.phone} />}
    </>
  );
}
