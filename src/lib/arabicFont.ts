import { Tajawal } from "next/font/google";

// Police dédiée aux articles de blog en arabe uniquement (voir src/lib/db/blogPosts.ts —
// `language: "ar"`) — chargée ici plutôt que globalement dans layout.tsx pour ne pas alourdir
// le reste du site, qui reste 100% français.
export const arabicFont = Tajawal({ subsets: ["arabic"], weight: ["400", "500", "700"], display: "swap" });
