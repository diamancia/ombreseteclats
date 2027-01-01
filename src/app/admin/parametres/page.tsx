"use client";
import { useEffect, useState } from "react";
import { adminFetch, uploadImage, IMAGE_PRESETS } from "@/lib/adminClient";
import { Upload, Save, Plus, Trash2, Pencil, AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import { MODULES } from "@/lib/modules";
import { SOCIAL_PLATFORMS, SocialIcon, normalizePlatformKey } from "@/components/SocialIcon";
import { DEFAULT_METAL_TYPES, DEFAULT_GOLD_COLORS, MetalType, GoldColor } from "@/lib/metals";
import { DEFAULT_STONE_OPTIONS, stoneKey, type StoneOption } from "@/lib/stones";
import StoneIcon from "@/components/StoneIcon";
import { MARKETING_FIELDS } from "@/lib/marketing";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [navModalOpen, setNavModalOpen] = useState(false);

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then(setSettings);
  }, []);

  if (!settings) return <p>Chargement…</p>;

  async function save() {
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const payload = { ...settings };
      if (!payload.adminPassword) delete payload.adminPassword;
      await adminFetch("/api/settings", { method: "PUT", body: JSON.stringify(payload) });
      setMsg("Paramètres enregistrés");
      setSettings({ ...settings, adminPassword: "" });
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleHero(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploadingHero(true);
    try {
      const url = await uploadImage(f, IMAGE_PRESETS.hero);
      setSettings({ ...settings, heroImageUrl: url });
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setUploadingHero(false);
    }
  }

  async function handleBanner(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploadingBanner(true);
    try {
      const url = await uploadImage(f, IMAGE_PRESETS.hero);
      setSettings({ ...settings, bannerUrl: url });
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setUploadingBanner(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="mb-8 font-serif text-3xl">Paramètres</h1>

      <div className="space-y-6">
        <Card title="Identité de la marque">
          <Field label="Nom" value={settings.brandName || ""} onChange={(v) => setSettings({ ...settings, brandName: v })} />
          <Field label="Tagline" value={settings.brandTagline || ""} onChange={(v) => setSettings({ ...settings, brandTagline: v })} />
        </Card>

        <div className="rounded-2xl border-2 border-[var(--primary)] bg-[var(--primary)]/5 p-4">
          <h2 className="font-serif text-lg">🎨 Apparence du site</h2>
          <p className="text-xs text-gray-500">
            Tout ce qui touche au header (barre du haut + bandeau défilant), à l&apos;accueil (Hero,
            bannière) et au pied de page se règle ici — sans toucher au code. Les marges et
            espacements sont fixes pour garder un rendu propre, seuls les textes/images/liens
            changent.
          </p>
        </div>

        <Card
          title="Navigation (barre du haut)"
          actions={
            <button
              type="button"
              onClick={() => setNavModalOpen((o) => !o)}
              className="flex flex-shrink-0 items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
            >
              <Pencil className="h-3 w-3" /> Modifier
            </button>
          }
        >
          {navModalOpen ? (
            <NavLinksEditor value={settings.navLinks || []} onChange={(v) => setSettings({ ...settings, navLinks: v })} />
          ) : (
            <div className="flex flex-wrap gap-2">
              {(settings.navLinks || []).length === 0 ? (
                <p className="text-xs text-gray-400">Aucun lien — clique sur Modifier pour en ajouter.</p>
              ) : (
                (settings.navLinks || []).map((l: NavLink, i: number) => (
                  <span key={`${l.href}-${i}`} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                    {l.label || "(sans titre)"}
                  </span>
                ))
              )}
            </div>
          )}
        </Card>

        <Card title="Bulles catégories (sous le header)">
          <p className="text-xs text-gray-400">
            Défilent en boucle juste sous le header, sur tout le site. Chacune renvoie vers une
            page (catégorie, best-sellers, nouveautés…) au clic. Ajoute, retire ou réordonne
            librement — laisse la liste vide pour masquer complètement cette rangée.
          </p>
          <CategoryBubblesEditor
            value={settings.categoryBubbles || []}
            onChange={(v) => setSettings({ ...settings, categoryBubbles: v })}
          />
        </Card>

        <Card title="Pierres naturelles — cartes de la vitrine (accueil, au-dessus des avis)">
          <p className="text-xs text-gray-400">
            Les 4 (ou plus) cartes qui défilent au-dessus des avis clients : Diamants, Pierres
            naturelles, Pierres organiques, Bijoux sur-mesure… Ce sont des sous-catégories de
            « Pierres naturelles ». Laisse la liste vide pour revenir aux 4 cartes par défaut.
          </p>
          <GemCardsEditor
            value={settings.gemCards || []}
            onChange={(v) => setSettings({ ...settings, gemCards: v })}
          />
        </Card>

        <Card title="Bandeau défilant (annonces & promotions)">
          <p className="text-xs text-gray-400">
            Défile en boucle tout en haut du site. Ajoute une info, une annonce ou une promotion ;
            renseigne une date/heure de fin pour afficher un compte à rebours (« chrono promo »).
            Laisse la liste vide pour revenir au texte par défaut.
          </p>
          <AnnouncementsEditor
            value={settings.announcements || []}
            onChange={(v) => setSettings({ ...settings, announcements: v })}
          />
        </Card>

        <Card title="Page d'accueil (Hero)">
          <Field label="Titre" value={settings.heroTitle || ""} onChange={(v) => setSettings({ ...settings, heroTitle: v })} />
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Sous-titre</label>
            <textarea
              rows={2}
              value={settings.heroSubtitle || ""}
              onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Image de présentation</label>
            <div className="flex items-center gap-4">
              {settings.heroImageUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={settings.heroImageUrl} alt="Hero" className="h-24 w-24 rounded-full object-cover ring-2 ring-gray-200 shadow-md" />
              )}
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--primary)] px-4 py-2 text-xs text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--background)]">
                <Upload className="h-4 w-4" /> {uploadingHero ? "Upload…" : "Changer l'image"}
                <input type="file" accept="image/*" onChange={handleHero} className="hidden" />
              </label>
            </div>
            <Field label="Ou URL directe" value={settings.heroImageUrl || ""} onChange={(v) => setSettings({ ...settings, heroImageUrl: v })} />
            <p className="mt-2 text-xs text-gray-400">
              Utilisée telle quelle si aucune photo n&apos;est ajoutée au carrousel ci-dessous.
            </p>
          </div>

          <div className="border-t border-gray-100 pt-4">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Boutons</label>
            <HeroButtonsEditor
              value={settings.heroButtons || []}
              onChange={(v) => setSettings({ ...settings, heroButtons: v })}
            />
          </div>

          <div className="border-t border-gray-100 pt-4">
            <label className="mb-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.heroSlidesEnabled !== false}
                onChange={(e) => setSettings({ ...settings, heroSlidesEnabled: e.target.checked })}
              />
              <span className="text-sm">Afficher une photo/un carrousel dans le Hero</span>
            </label>
            <p className="mb-3 text-xs text-gray-400">
              Décoché : le bloc texte du Hero prend toute la largeur, aucun espace n&apos;est
              réservé pour une image. Ajoute plusieurs photos ci-dessous pour un carrousel
              défilant automatiquement, chacune avec son propre bouton (ex: « Acheter » vers un
              produit, « Réserver » vers /sur-mesure) — laisse vide pour garder une simple photo
              fixe.
            </p>
            <div className="mb-3 flex items-center gap-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Vitesse de défilement</label>
              <input
                type="number"
                min={1}
                step={0.5}
                value={(settings.heroSlidesIntervalMs ?? 5000) / 1000}
                onChange={(e) => setSettings({ ...settings, heroSlidesIntervalMs: Math.max(1, parseFloat(e.target.value) || 5) * 1000 })}
                onFocus={(e) => e.currentTarget.select()}
                className="w-20 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
              />
              <span className="text-xs text-gray-400">secondes entre chaque photo</span>
            </div>
            <HeroSlidesEditor
              value={settings.heroSlides || []}
              onChange={(v) => setSettings({ ...settings, heroSlides: v })}
            />
          </div>
        </Card>

        <Card title="Bannière publicitaire (pleine largeur)">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!settings.bannerEnabled}
              onChange={(e) => setSettings({ ...settings, bannerEnabled: e.target.checked })}
            />
            <span className="text-sm">Afficher la bannière sur la page d&apos;accueil</span>
          </label>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Type de média</label>
            <div className="flex gap-2">
              {(["photo", "video"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSettings({ ...settings, bannerType: t })}
                  className={`rounded-full px-4 py-2 text-xs font-medium capitalize transition-colors ${
                    (settings.bannerType || "photo") === t
                      ? "bg-[var(--primary)] text-[var(--background)]"
                      : "border border-gray-200 text-gray-500"
                  }`}
                >
                  {t === "photo" ? "Photo" : "Vidéo"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Taille d&apos;affichage</label>
            <div className="flex gap-2">
              {(["compacte", "standard", "pleine"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSettings({ ...settings, bannerSize: s })}
                  className={`rounded-full px-4 py-2 text-xs font-medium capitalize transition-colors ${
                    (settings.bannerSize || "standard") === s
                      ? "bg-[var(--primary)] text-[var(--background)]"
                      : "border border-gray-200 text-gray-500"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {(settings.bannerType || "photo") === "photo" ? (
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Image</label>
              <div className="flex items-center gap-4">
                {settings.bannerUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={settings.bannerUrl} alt="Bannière" className="h-16 w-28 rounded-lg object-cover ring-2 ring-gray-200" />
                )}
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--primary)] px-4 py-2 text-xs text-[var(--primary)] hover:bg-[var(--primary)] hover:text-[var(--background)]">
                  <Upload className="h-4 w-4" /> {uploadingBanner ? "Upload…" : "Changer l'image"}
                  <input type="file" accept="image/*" onChange={handleBanner} className="hidden" />
                </label>
              </div>
              <div className="mt-2">
                <Field label="Ou URL directe" value={settings.bannerUrl || ""} onChange={(v) => setSettings({ ...settings, bannerUrl: v })} />
              </div>
            </div>
          ) : (
            <Field
              label="URL de la vidéo (lien direct, YouTube ou Vimeo)"
              value={settings.bannerUrl || ""}
              onChange={(v) => setSettings({ ...settings, bannerUrl: v })}
            />
          )}

          <Field
            label="Lien au clic (optionnel)"
            value={settings.bannerLink || ""}
            onChange={(v) => setSettings({ ...settings, bannerLink: v })}
          />
        </Card>

        <Card title="Contact" id="card-contact">
          <Field label="Email" type="email" value={settings.email || ""} onChange={(v) => setSettings({ ...settings, email: v })} />
          <Field label="Téléphone" value={settings.phone || ""} onChange={(v) => setSettings({ ...settings, phone: v })} />
          <Field label="Zone de livraison" value={settings.zone || ""} onChange={(v) => setSettings({ ...settings, zone: v })} />
          <Field
            label="Adresse (affichée en pied de page + carte Google Maps, sur tout le site)"
            value={settings.address || ""}
            onChange={(v) => setSettings({ ...settings, address: v })}
          />
          <p className="text-xs text-gray-400">
            Laisser vide si vous n&apos;avez pas de boutique/atelier ouvert au public — aucune carte ne s&apos;affichera.
          </p>
        </Card>

        <Card title="Réseaux sociaux — Publication automatique">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.socialAutoPublish !== false}
              onChange={(e) => setSettings({ ...settings, socialAutoPublish: e.target.checked })}
            />
            <span className="text-sm">Publier automatiquement un produit validé sur Facebook / Instagram / Pinterest</span>
          </label>
          <p className="text-xs text-gray-400">
            Le bouton « Publier » reste toujours disponible sur chaque produit pour republier ou forcer une publication manuelle, même en mode automatique.
          </p>
        </Card>

        <Card title="Réseaux sociaux (pied de page & header)">
          <SocialLinksEditor value={settings.socialLinks || []} onChange={(v) => setSettings({ ...settings, socialLinks: v })} />
        </Card>

        <Card title="Créneaux de retrait">
          <Field
            label="Créneaux (séparés par virgule)"
            value={(settings.slots || []).join(", ")}
            onChange={(v) => setSettings({ ...settings, slots: v.split(",").map((s: string) => s.trim()).filter(Boolean) })}
          />
          <Field type="number" label="Délai minimum global (heures)" value={settings.minDelay || 2} onChange={(v) => setSettings({ ...settings, minDelay: parseInt(v) || 2 })} />
          <WeekdayPicker value={settings.openWeekdays || [2, 3, 4, 5, 6]} onChange={(v) => setSettings({ ...settings, openWeekdays: v })} />
          <ClosedDatesPicker value={settings.closedDates || []} onChange={(v) => setSettings({ ...settings, closedDates: v })} />
        </Card>

        <Card title="Mentions légales (footer)">
          <p className="text-xs text-gray-400">
            Affichées sur /cgv, /rgpd et /cookies (liés depuis le pied de page). Laisse vide pour
            garder un texte par défaut adapté à une bijouterie.
          </p>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Conditions générales de vente</label>
            <textarea
              rows={5}
              value={settings.cgv || ""}
              onChange={(e) => setSettings({ ...settings, cgv: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Confidentialité (RGPD)</label>
            <textarea
              rows={5}
              value={settings.rgpd || ""}
              onChange={(e) => setSettings({ ...settings, rgpd: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Politique de cookies</label>
            <textarea
              rows={3}
              value={settings.cookiesPolicy || ""}
              onChange={(e) => setSettings({ ...settings, cookiesPolicy: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
        </Card>

        <Card title="Métaux & couleurs">
          <p className="text-xs text-gray-400">
            Métaux vendus (utilisés comme filtre boutique et dans l&apos;import produit) et
            couleurs d&apos;or disponibles — modifiables librement, sans toucher au code.
          </p>
          <MetalTypesEditor
            value={settings.metalTypes || DEFAULT_METAL_TYPES}
            onChange={(v) => setSettings({ ...settings, metalTypes: v })}
          />
          <div className="pt-2">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Couleurs d&apos;or</label>
            <GoldColorsEditor
              value={settings.goldColors || DEFAULT_GOLD_COLORS}
              onChange={(v) => setSettings({ ...settings, goldColors: v })}
            />
          </div>
        </Card>

        <Card title="Pierres du filtre boutique">
          {settings.stoneTypes === undefined ? (
            <p className="text-sm text-amber-700">
              Pour ajouter des pierres ici, exécutez d&apos;abord le fichier
              supabase/migrations/0010_stone_types.sql dans Supabase (SQL Editor), puis rechargez la page.
            </p>
          ) : (
            <StoneTypesEditor
              value={settings.stoneTypes.length ? settings.stoneTypes : DEFAULT_STONE_OPTIONS}
              onChange={(v) => setSettings({ ...settings, stoneTypes: v })}
            />
          )}
        </Card>

        <Card title="Publicité & traceurs">
          {settings.marketing === undefined ? (
            <p className="text-sm text-amber-700">
              Pour activer les traceurs, exécutez d&apos;abord le fichier supabase/migrations/0011_landing_templates.sql dans
              Supabase (SQL Editor), puis rechargez la page.
            </p>
          ) : (
            <>
              <p className="text-xs text-gray-400">
                Collez l&apos;identifiant donné par chaque régie ; laissez vide celles que vous n&apos;utilisez pas. Les traceurs ne
                se chargent que si le visiteur accepte les cookies.
              </p>
              {MARKETING_FIELDS.map((f) => {
                const v = settings.marketing[f.key] || "";
                return (
                  <div key={f.key}>
                    <Field
                      label={f.label}
                      value={v}
                      onChange={(x) => setSettings({ ...settings, marketing: { ...settings.marketing, [f.key]: x.trim() } })}
                    />
                    <p className={`mt-1 text-xs ${v && !f.re.test(v) ? "text-red-600" : "text-gray-400"}`}>
                      {v && !f.re.test(v) ? "Format incorrect : ce traceur ne sera pas chargé. " : ""}
                      {f.hint}
                    </p>
                  </div>
                );
              })}
            </>
          )}
        </Card>

        <Card title="Tarification — longueur de chaîne">
          <p className="text-xs text-gray-400">
            Règle de calcul appliquée aux produits avec « longueur personnalisable » (colliers,
            bracelets, gourmettes…) : le surcoût est calculé automatiquement à partir de la
            longueur choisie et n&apos;est jamais montré séparément au client — seul le prix total
            change. Surcoût = (longueur − longueur de référence) × prix au centimètre.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <Field
              type="number"
              label="Longueur de référence (cm)"
              value={settings.chainLengthPricing?.refCm ?? 40}
              onChange={(v) =>
                setSettings({
                  ...settings,
                  chainLengthPricing: { ...settings.chainLengthPricing, refCm: parseFloat(v) || 0 },
                })
              }
            />
            <Field
              type="number"
              label="Prix par centimètre (DH)"
              value={settings.chainLengthPricing?.pricePerCm ?? 5}
              onChange={(v) =>
                setSettings({
                  ...settings,
                  chainLengthPricing: { ...settings.chainLengthPricing, pricePerCm: parseFloat(v) || 0 },
                })
              }
            />
          </div>
        </Card>

        <Card title="Modules">
          <p className="text-xs text-gray-400">
            Active ou désactive les fonctionnalités du site — aucune installation, tout est déjà intégré au code.
          </p>
          <ModulesPanel value={settings.moduleFlags || {}} onChange={(v) => setSettings({ ...settings, moduleFlags: v })} />
        </Card>

        <Card title="Mot de passe admin">
          <Field
            type="password"
            label="Nouveau mot de passe (laisser vide pour ne pas changer)"
            value={settings.adminPassword || ""}
            onChange={(v) => setSettings({ ...settings, adminPassword: v })}
          />
        </Card>

        {msg && <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{msg}</div>}
        {err && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{err}</div>}

        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 rounded-sm bg-[var(--primary)] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[var(--background)] hover:bg-[var(--primary-dark)] disabled:opacity-60"
        >
          <Save className="h-4 w-4" /> {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </div>
  );
}

function StoneTypesEditor({ value, onChange }: { value: StoneOption[]; onChange: (v: StoneOption[]) => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function add() {
    const label = name.trim();
    const key = stoneKey(label);
    if (!key) return;
    if (value.some((s) => s.key === key)) return setError("Cette pierre existe déjà.");
    onChange([...value, { key, label }]);
    setName("");
    setError("");
  }

  async function setIcon(key: string, file?: File) {
    if (!file) return;
    if (file.size > 300 * 1024) return setError("Icône trop lourde : 300 Ko maximum (PNG ou SVG).");
    try {
      const url = await uploadImage(file, { keepFormat: true });
      onChange(value.map((s) => (s.key === key ? { ...s, icon: url } : s)));
      setError("");
    } catch (e: any) {
      setError(e.message);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400">
        Icône : PNG à fond transparent ou SVG, carré. Sans image, une icône par défaut est dessinée.
        Pensez à cliquer sur « Enregistrer » après vos changements.
      </p>
      {value.map((s) => (
        <div key={s.key} className="flex items-center gap-3">
          <StoneIcon stoneKey={s.key} url={s.icon} />
          <input
            value={s.label}
            onChange={(e) => onChange(value.map((x) => (x.key === s.key ? { ...x, label: e.target.value } : x)))}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
          />
          <label className="cursor-pointer text-xs font-semibold underline">
            Icône
            <input type="file" accept="image/png,image/svg+xml,image/webp" className="hidden" onChange={(e) => setIcon(s.key, e.target.files?.[0])} />
          </label>
          <button type="button" aria-label={`Supprimer ${s.label}`} onClick={() => onChange(value.filter((x) => x.key !== s.key))}>
            <Trash2 className="h-4 w-4 text-gray-400" />
          </button>
        </div>
      ))}
      <div className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder="Nouvelle pierre — ex. Opale"
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
        />
        <button type="button" onClick={add} className="flex items-center gap-1 rounded-lg bg-[var(--primary)] px-3 py-2 text-xs font-semibold text-white">
          <Plus className="h-4 w-4" /> Ajouter
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

function Card({
  title,
  id,
  actions,
  children,
}: {
  title: string;
  id?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className="scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm transition-shadow target:ring-2 target:ring-[var(--primary)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-serif text-xl">{title}</h2>
        {actions}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: any; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm focus:border-[var(--primary)] focus:outline-none"
      />
    </div>
  );
}

const WEEKDAYS = ["Dim.", "Lun.", "Mar.", "Mer.", "Jeu.", "Ven.", "Sam."];

function WeekdayPicker({ value, onChange }: { value: number[]; onChange: (v: number[]) => void }) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Jours d&apos;ouverture</label>
      <p className="mb-3 text-xs text-gray-400">Décochez vos jours de fermeture (ex : dimanche et lundi).</p>
      <div className="flex flex-wrap gap-2">
        {WEEKDAYS.map((name, idx) => {
          const active = value.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                if (active) onChange(value.filter((v) => v !== idx));
                else onChange([...value, idx].sort());
              }}
              className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                active ? "bg-[var(--primary)] text-[var(--background)]" : "border border-gray-200 text-gray-500"
              }`}
            >
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ClosedDatesPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [newDate, setNewDate] = useState("");
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider">Jours fermés (fériés, congés…)</label>
      <div className="mb-3 flex gap-2">
        <input
          type="date"
          value={newDate}
          onChange={(e) => setNewDate(e.target.value)}
          className="flex-1 rounded-lg border border-gray-300 bg-white text-gray-900 px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={() => {
            if (!newDate || value.includes(newDate)) return;
            onChange([...value, newDate].sort());
            setNewDate("");
          }}
          className="rounded-sm bg-[var(--primary)] px-4 text-xs font-semibold uppercase tracking-widest text-[var(--background)]"
        >
          Ajouter
        </button>
      </div>
      {value.length === 0 ? (
        <p className="text-xs text-gray-400">Aucune date fermée</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {value.map((d) => (
            <span key={d} className="flex items-center gap-2 rounded-full bg-gray-50 px-3 py-1 text-xs">
              {d}
              <button type="button" onClick={() => onChange(value.filter((x) => x !== d))} className="text-red-600">
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

type NavLink = { href: string; label: string };

// Où envoie le bouton "Éditer" d'un lien de nav : édition directe sur la page quand le
// contenu vient de Paramètres (Accueil = Hero + À propos), sinon vers l'écran admin qui
// gère réellement ce contenu (Boutique -> Produits), sinon un simple aperçu de la page.
function editActionFor(href: string): { kind: "inline" | "scroll" | "admin" | "preview"; url: string } {
  if (!href || href === "/") return { kind: "inline", url: "/?edit=1" };
  if (href === "/contact" || href === "/#contact") return { kind: "scroll", url: "/admin/parametres#card-contact" };
  if (href.startsWith("/#")) {
    return { kind: "inline", url: `/?edit=1${href.slice(1)}` };
  }
  if (href.startsWith("/catalogue")) return { kind: "admin", url: "/admin/produits" };
  return { kind: "preview", url: href };
}

function NavLinksEditor({ value, onChange }: { value: NavLink[]; onChange: (v: NavLink[]) => void }) {
  function update(idx: number, patch: Partial<NavLink>) {
    onChange(value.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  }
  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }
  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  }
  function openEditor(href: string) {
    const action = editActionFor(href);
    if (action.kind === "scroll") {
      window.location.hash = "";
      window.location.href = action.url;
      return;
    }
    window.open(action.url, "_blank");
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-gray-400">
        Le crayon ouvre directement le contenu de cette page : édition en direct sur la page pour
        l&apos;accueil, écran dédié pour la boutique, sinon un aperçu de la page.
      </p>
      {value.map((l, i) => (
        <div key={i} className="flex items-center gap-2 rounded-lg bg-gray-50 p-2">
          <div className="flex flex-col">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">
              ▲
            </button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">
              ▼
            </button>
          </div>
          <input
            placeholder="Libellé"
            value={l.label}
            onChange={(e) => update(i, { label: e.target.value })}
            className="w-40 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <input
            placeholder="/chemin"
            value={l.href}
            onChange={(e) => update(i, { href: e.target.value })}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <button
            type="button"
            onClick={() => openEditor(l.href)}
            title="Éditer le contenu de cette page"
            className="text-[var(--primary)] hover:text-[var(--primary-dark)]"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => remove(i)} className="text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { href: "/", label: "Nouveau lien" }])}
        className="flex items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
      >
        <Plus className="h-3 w-3" /> Ajouter un lien de navigation
      </button>
    </div>
  );
}

type SocialLink = { platform: string; url: string; active: boolean; showInHeader?: boolean };

function SocialLinksEditor({ value, onChange }: { value: SocialLink[]; onChange: (v: SocialLink[]) => void }) {
  function update(idx: number, patch: Partial<SocialLink>) {
    onChange(value.map((l, i) => (i === idx ? { ...l, ...patch } : l)));
  }
  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-gray-400">
        Coche un réseau, colle son URL directe — il apparaît aussitôt en pied de page avec sa
        propre icône. Décoche « Actif » pour le retirer sans perdre le lien enregistré. Coche en
        plus « Header » pour l&apos;afficher aussi, en couleur, tout en haut du site à côté du
        picto de localisation.
      </p>
      {value.map((s, i) => {
        const key = normalizePlatformKey(s.platform);
        const isCustom = key === "autre";
        return (
          <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg bg-gray-50 p-2">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white text-[var(--primary)] ring-1 ring-gray-200">
              <SocialIcon platform={s.platform} className="h-4 w-4" />
            </div>
            <select
              value={key}
              onChange={(e) => update(i, { platform: e.target.value === "autre" ? "" : e.target.value })}
              className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900"
            >
              {SOCIAL_PLATFORMS.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>
            {isCustom && (
              <input
                placeholder="Nom du réseau"
                value={s.platform}
                onChange={(e) => update(i, { platform: e.target.value })}
                className="w-32 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
              />
            )}
            <input
              placeholder="https://…"
              value={s.url}
              onChange={(e) => update(i, { url: e.target.value })}
              className="min-w-[180px] flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
            />
            <label className="flex items-center gap-1 text-xs text-gray-500">
              <input type="checkbox" checked={s.active !== false} onChange={(e) => update(i, { active: e.target.checked })} />
              Actif
            </label>
            <label className="flex items-center gap-1 text-xs text-gray-500">
              <input
                type="checkbox"
                checked={!!s.showInHeader}
                onChange={(e) => update(i, { showInHeader: e.target.checked })}
              />
              Header
            </label>
            <button type="button" onClick={() => remove(i)} className="text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => onChange([...value, { platform: "instagram", url: "", active: true, showInHeader: false }])}
        className="flex items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
      >
        <Plus className="h-3 w-3" /> Ajouter un réseau social
      </button>
    </div>
  );
}

type CategoryBubble = { label: string; href: string; imageUrl?: string };

function CategoryBubblesEditor({ value, onChange }: { value: CategoryBubble[]; onChange: (v: CategoryBubble[]) => void }) {
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  function update(idx: number, patch: Partial<CategoryBubble>) {
    onChange(value.map((b, i) => (i === idx ? { ...b, ...patch } : b)));
  }
  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }
  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  }
  async function handleImage(idx: number, file: File) {
    setUploadingIdx(idx);
    try {
      const url = await uploadImage(file, IMAGE_PRESETS.thumbnail);
      update(idx, { imageUrl: url });
    } finally {
      setUploadingIdx(null);
    }
  }

  return (
    <div className="space-y-2">
      {value.map((b, i) => (
        <div key={i} className="flex items-center gap-2 rounded-lg bg-gray-50 p-2">
          <div className="flex flex-col">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▲</button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▼</button>
          </div>
          <label className="relative flex h-10 w-10 flex-shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-gray-200">
            {b.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={b.imageUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <Upload className="h-3.5 w-3.5 text-gray-400" />
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleImage(i, e.target.files[0])}
            />
          </label>
          {uploadingIdx === i && <span className="text-[10px] text-gray-400">Upload…</span>}
          <input
            placeholder="Libellé (ex: Bagues)"
            value={b.label}
            onChange={(e) => update(i, { label: e.target.value })}
            className="w-32 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <input
            placeholder="Lien (ex: /catalogue?cat=...)"
            value={b.href}
            onChange={(e) => update(i, { href: e.target.value })}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <button type="button" onClick={() => remove(i)} className="text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { label: "", href: "/catalogue" }])}
        className="flex items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
      >
        <Plus className="h-3 w-3" /> Ajouter une bulle
      </button>
    </div>
  );
}

type GemCard = { title: string; href: string; imageUrl?: string; description?: string };

function GemCardsEditor({ value, onChange }: { value: GemCard[]; onChange: (v: GemCard[]) => void }) {
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  function update(idx: number, patch: Partial<GemCard>) {
    onChange(value.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  }
  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }
  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  }
  async function handleImage(idx: number, file: File) {
    setUploadingIdx(idx);
    try {
      const url = await uploadImage(file, IMAGE_PRESETS.thumbnail);
      update(idx, { imageUrl: url });
    } finally {
      setUploadingIdx(null);
    }
  }

  return (
    <div className="space-y-2">
      {value.map((c, i) => (
        <div key={i} className="rounded-lg bg-gray-50 p-2">
          <div className="flex items-center gap-2">
            <div className="flex flex-col">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▲</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▼</button>
            </div>
            <label className="relative flex h-10 w-10 flex-shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-gray-200">
              {c.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={c.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-gray-400" />
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleImage(i, e.target.files[0])}
              />
            </label>
            {uploadingIdx === i && <span className="text-[10px] text-gray-400">Upload…</span>}
            <input
              placeholder="Titre (ex: Diamants)"
              value={c.title}
              onChange={(e) => update(i, { title: e.target.value })}
              className="w-36 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
            />
            <input
              placeholder="Lien (ex: /catalogue?espece=diamant)"
              value={c.href}
              onChange={(e) => update(i, { href: e.target.value })}
              className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
            />
            <button type="button" onClick={() => remove(i)} className="text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-1.5 pl-[52px]">
            <label className="mb-1 block text-[10px] text-gray-400">
              Descriptif affiché sous « {c.title || `carte ${i + 1}`} » (court, avec la flèche "Explorer →")
            </label>
            <textarea
              placeholder='Ex : Nos diamants naturels ou de laboratoire sont de différentes catégories et qualités, nous les choisissons soigneusement pour vous.'
              rows={2}
              value={c.description || ""}
              onChange={(e) => update(i, { description: e.target.value })}
              className="w-full rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { title: "", href: "/catalogue" }])}
        className="flex items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
      >
        <Plus className="h-3 w-3" /> Ajouter une carte
      </button>
    </div>
  );
}

type HeroButton = { label: string; href: string };

function HeroButtonsEditor({ value, onChange }: { value: HeroButton[]; onChange: (v: HeroButton[]) => void }) {
  function update(idx: number, patch: Partial<HeroButton>) {
    onChange(value.map((b, i) => (i === idx ? { ...b, ...patch } : b)));
  }
  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }
  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-gray-400">
        Boutons affichés sous le titre du Hero (accueil). Le premier bouton reprend le style plein
        (fond doré), les suivants le style contour.
      </p>
      {value.map((b, i) => (
        <div key={i} className="flex items-center gap-2 rounded-lg bg-gray-50 p-2">
          <div className="flex flex-col">
            <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▲</button>
            <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▼</button>
          </div>
          <input
            placeholder="Libellé (ex: Découvrir les collections)"
            value={b.label}
            onChange={(e) => update(i, { label: e.target.value })}
            className="w-56 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <input
            placeholder="Lien (ex: /catalogue)"
            value={b.href}
            onChange={(e) => update(i, { href: e.target.value })}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <button type="button" onClick={() => remove(i)} className="text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { label: "Nouveau bouton", href: "/catalogue" }])}
        className="flex items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
      >
        <Plus className="h-3 w-3" /> Ajouter un bouton
      </button>
    </div>
  );
}

type HeroSlide = { imageUrl: string; ctaLabel?: string; ctaLink?: string; ctaAlign?: "left" | "center" | "right" };

const CTA_ALIGN_OPTIONS: { key: "left" | "center" | "right"; icon: typeof AlignLeft; label: string }[] = [
  { key: "left", icon: AlignLeft, label: "Bouton à gauche" },
  { key: "center", icon: AlignCenter, label: "Bouton au centre" },
  { key: "right", icon: AlignRight, label: "Bouton à droite" },
];

function HeroSlidesEditor({ value, onChange }: { value: HeroSlide[]; onChange: (v: HeroSlide[]) => void }) {
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  function update(idx: number, patch: Partial<HeroSlide>) {
    onChange(value.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  }
  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }
  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  }
  async function handleImage(idx: number, file: File) {
    setUploadingIdx(idx);
    try {
      const url = await uploadImage(file, IMAGE_PRESETS.hero);
      update(idx, { imageUrl: url });
    } finally {
      setUploadingIdx(null);
    }
  }

  return (
    <div className="space-y-2">
      {value.map((s, i) => (
        <div key={i} className="rounded-lg bg-gray-50 p-2">
          <div className="flex items-center gap-2">
            <div className="flex flex-col">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▲</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} className="text-gray-400 hover:text-gray-700 disabled:opacity-30">▼</button>
            </div>
            <label className="relative flex h-10 w-10 flex-shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-gray-200">
              {s.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={s.imageUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-gray-400" />
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleImage(i, e.target.files[0])}
              />
            </label>
            {uploadingIdx === i && <span className="text-[10px] text-gray-400">Upload…</span>}
            <input
              placeholder="Texte du bouton (ex: Acheter)"
              value={s.ctaLabel || ""}
              onChange={(e) => update(i, { ctaLabel: e.target.value })}
              className="w-40 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
            />
            <input
              placeholder="Lien du bouton (ex: /produit/...)"
              value={s.ctaLink || ""}
              onChange={(e) => update(i, { ctaLink: e.target.value })}
              className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
            />
            <div className="flex flex-shrink-0 items-center rounded-lg border border-gray-200 bg-white">
              {CTA_ALIGN_OPTIONS.map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  type="button"
                  title={label}
                  onClick={() => update(i, { ctaAlign: key })}
                  className={`p-1.5 ${(s.ctaAlign || "center") === key ? "bg-[var(--primary)] text-white" : "text-gray-400 hover:text-gray-700"}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => remove(i)} className="text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { imageUrl: "" }])}
        className="flex items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
      >
        <Plus className="h-3 w-3" /> Ajouter une photo
      </button>
    </div>
  );
}

type Announcement = {
  text: string;
  link?: string;
  expiresAt?: string;
  active?: boolean;
  theme?: "dore" | "promo" | "black_friday" | "nouveaute";
};

const ANNOUNCEMENT_THEMES: { value: NonNullable<Announcement["theme"]>; label: string }[] = [
  { value: "dore", label: "Doré (défaut)" },
  { value: "promo", label: "Promo (rouge)" },
  { value: "black_friday", label: "Black Friday (noir)" },
  { value: "nouveaute", label: "Nouveauté (vert)" },
];

function AnnouncementsEditor({ value, onChange }: { value: Announcement[]; onChange: (v: Announcement[]) => void }) {
  function update(idx: number, patch: Partial<Announcement>) {
    onChange(value.map((a, i) => (i === idx ? { ...a, ...patch } : a)));
  }
  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-2">
      {value.map((a, i) => (
        <div key={i} className="space-y-2 rounded-lg bg-gray-50 p-3">
          <div className="flex items-center gap-2">
            <input
              placeholder="Texte de l'annonce (ex : -20% ce week-end sur la collection Femme)"
              value={a.text}
              onChange={(e) => update(i, { text: e.target.value })}
              className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900"
            />
            <button type="button" onClick={() => remove(i)} className="text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Lien au clic (optionnel, ex: /catalogue?genre=femme)"
              value={a.link || ""}
              onChange={(e) => update(i, { link: e.target.value })}
              className="min-w-[220px] flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
            />
            <label className="flex items-center gap-2 text-xs text-gray-500">
              Fin (chrono)
              <input
                type="datetime-local"
                value={a.expiresAt ? a.expiresAt.slice(0, 16) : ""}
                onChange={(e) => update(i, { expiresAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
              />
            </label>
            <label className="flex items-center gap-1 text-xs text-gray-500">
              <input type="checkbox" checked={a.active !== false} onChange={(e) => update(i, { active: e.target.checked })} />
              Actif
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-gray-400">Thème du bandeau :</span>
            {ANNOUNCEMENT_THEMES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => update(i, { theme: t.value })}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  (a.theme || "dore") === t.value
                    ? "bg-[var(--primary)] text-white"
                    : "border border-gray-300 text-gray-600 hover:border-[var(--primary)]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { text: "", active: true }])}
        className="flex items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
      >
        <Plus className="h-3 w-3" /> Ajouter une annonce / promotion
      </button>
    </div>
  );
}

function ModulesPanel({ value, onChange }: { value: Record<string, boolean>; onChange: (v: Record<string, boolean>) => void }) {
  return (
    <div className="space-y-2">
      {MODULES.map((m) => {
        const active = value[m.key] !== false;
        return (
          <div key={m.key} className="flex items-center justify-between gap-4 rounded-lg bg-gray-50 p-3">
            <div>
              <p className="text-sm font-semibold text-gray-900">{m.label}</p>
              <p className="text-xs text-gray-400">{m.description}</p>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => onChange({ ...value, [m.key]: e.target.checked })}
              />
              <span className="text-xs text-gray-500">{active ? "Actif" : "Inactif"}</span>
            </label>
          </div>
        );
      })}
    </div>
  );
}

function MetalTypesEditor({ value, onChange }: { value: MetalType[]; onChange: (v: MetalType[]) => void }) {
  function update(idx: number, patch: Partial<MetalType>) {
    onChange(value.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  }
  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider">Métaux (filtre boutique)</label>
      {value.map((m, i) => (
        <div key={i} className="flex items-center gap-2 rounded-lg bg-gray-50 p-2">
          <input
            placeholder="clé (ex: or)"
            value={m.key}
            onChange={(e) => update(i, { key: e.target.value })}
            className="w-28 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <input
            placeholder="Libellé (ex: Or)"
            value={m.label}
            onChange={(e) => update(i, { label: e.target.value })}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <button type="button" onClick={() => remove(i)} className="text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { key: "", label: "" }])}
        className="flex items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
      >
        <Plus className="h-3 w-3" /> Ajouter un métal
      </button>
    </div>
  );
}

function GoldColorsEditor({ value, onChange }: { value: GoldColor[]; onChange: (v: GoldColor[]) => void }) {
  function update(idx: number, patch: Partial<GoldColor>) {
    onChange(value.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  }
  function remove(idx: number) {
    onChange(value.filter((_, i) => i !== idx));
  }
  return (
    <div className="space-y-2">
      {value.map((c, i) => (
        <div key={i} className="flex items-center gap-2 rounded-lg bg-gray-50 p-2">
          <input
            type="color"
            value={c.hex || "#cccccc"}
            onChange={(e) => update(i, { hex: e.target.value })}
            className="h-8 w-8 flex-shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-0"
          />
          <input
            placeholder="clé (ex: rose)"
            value={c.key}
            onChange={(e) => update(i, { key: e.target.value })}
            className="w-24 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <input
            placeholder="Libellé (ex: Or rose)"
            value={c.label}
            onChange={(e) => update(i, { label: e.target.value })}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm text-gray-900"
          />
          <button type="button" onClick={() => remove(i)} className="text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...value, { key: "", label: "", hex: "#cccccc" }])}
        className="flex items-center gap-1 text-xs font-semibold uppercase text-[var(--primary)] hover:underline"
      >
        <Plus className="h-3 w-3" /> Ajouter une couleur
      </button>
    </div>
  );
}
