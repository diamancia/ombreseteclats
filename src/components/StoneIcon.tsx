// Icône d'une pierre : l'image ajoutée dans l'admin si elle existe, sinon un dessin par défaut.
const L = { fill: "none", stroke: "#fff", strokeOpacity: 0.7, strokeWidth: 1 };
const G = { fill: "none", stroke: "#6f8797", strokeWidth: 1 };

const SHAPES: Record<string, React.ReactNode> = {
  perle: (
    <>
      <circle cx="20" cy="20" r="14" fill="#efe6da" stroke="#b9a78e" strokeWidth="1.2" />
      <ellipse cx="15" cy="14" rx="5" ry="3.5" fill="#fff" />
    </>
  ),
  saphir: (
    <>
      <polygon points="12,6 28,6 34,12 34,28 28,34 12,34 6,28 6,12" fill="#1f3f8f" stroke="#142a63" strokeWidth="1.2" />
      <path d="M14 13H26L27 14V26L26 27H14L13 26V14Z M6 12L13 14M34 12L27 14M34 28L27 26M6 28L13 26M12 6L14 13M28 6L26 13M28 34L26 27M12 34L14 27" {...L} />
    </>
  ),
  rubis: (
    <>
      <ellipse cx="20" cy="20" rx="12" ry="16" fill="#a1123a" stroke="#6e0a27" strokeWidth="1.2" />
      <path d="M20 11L26 16V24L20 29L14 24V16Z M20 4V11M20 36V29M8 20H14M32 20H26M11 9L14 16M29 9L26 16M11 31L14 24M29 31L26 24" {...L} />
    </>
  ),
  emeraude: (
    <>
      <polygon points="13,4 27,4 32,9 32,31 27,36 13,36 8,31 8,9" fill="#0f7a52" stroke="#085237" strokeWidth="1.2" />
      <path d="M15 9H25L27 11V29L25 31H15L13 29V11Z M17 14H23V26H17Z M8 9L13 11M32 9L27 11M32 31L27 29M8 31L13 29" {...L} />
    </>
  ),
  diamant: (
    <>
      <polygon points="11,8 29,8 36,16 20,35 4,16" fill="#dbe8f0" stroke="#6f8797" strokeWidth="1.2" />
      <path d="M4 16H36M11 8L15 16L20 35L25 16L29 8M15 16L20 8L25 16" {...G} />
    </>
  ),
  rosace: (
    <>
      <circle cx="20" cy="20" r="15" fill="#e9eef0" stroke="#6f8797" strokeWidth="1.2" />
      <path d="M20 12L27 16V24L20 28L13 24V16Z M20 20V12M20 20L27 16M20 20L27 24M20 20V28M20 20L13 24M20 20L13 16M20 12V5M27 16L33 12.5M27 24L33 27.5M20 28V35M13 24L7 27.5M13 16L7 12.5" {...G} />
    </>
  ),
  tourmaline: (
    <>
      <path d="M14 4H26V20H14Z" fill="#2f8f5f" />
      <path d="M14 20H26V36H14Z" fill="#d4547e" />
      <path d="M14 4H26V36H14Z M18 4V36M22 4V36" {...L} />
    </>
  ),
  // Un mélange de pierres : toutes celles qui n'ont pas leur propre case.
  autres: (
    <>
      <ellipse cx="13" cy="14" rx="8" ry="10" fill="#7b4fa3" />
      <polygon points="23,5 33,5 37,12 28,22 19,12" fill="#2aa7a0" />
      <polygon points="8,26 16,22 23,29 19,37 10,36" fill="#e0a12f" />
      <circle cx="29" cy="29" r="8" fill="#d4547e" />
      <path d="M13 8V20M23 12H33M28 5V22M11 29L19 33M26 26L32 32" fill="none" stroke="#fff" strokeOpacity="0.55" />
    </>
  ),
};

const FALLBACK = (
  <>
    <polygon points="11,8 29,8 36,16 20,35 4,16" fill="#e6d3ad" stroke="#a3835a" strokeWidth="1.2" />
    <path d="M4 16H36M15 16L20 35L25 16" fill="none" stroke="#a3835a" strokeWidth="1" />
  </>
);

export default function StoneIcon({ stoneKey, url, size = 36 }: { stoneKey: string; url?: string; size?: number }) {
  if (url) {
    /* eslint-disable-next-line @next/next/no-img-element */
    return <img src={url} alt="" width={size} height={size} className="shrink-0 object-contain" style={{ width: size, height: size }} />;
  }
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="shrink-0">
      {SHAPES[stoneKey] || FALLBACK}
    </svg>
  );
}
