// Rubriques et réglages de la page Blog (colonne settings.blog_config).
export const BLOG_CATEGORIES = [
  { id: "actu", label: "Actu" },
  { id: "creation", label: "Création" },
  { id: "pierres", label: "Pierres" },
] as const;

export type BlogCategoryId = (typeof BLOG_CATEGORIES)[number]["id"];

export type BlogStory = { kicker: string; title: string; imageUrl: string; link: string };

export type BlogConfig = {
  title: string;
  storiesEnabled: boolean;
  stories: BlogStory[];
  labels: Record<BlogCategoryId, string>;
  viewerImageUrl: string;
  buttonLabel: string;
  buttonLink: string;
  animationEnabled: boolean;
};

export const DEFAULT_BLOG_CONFIG: BlogConfig = {
  title: "Le Journal de l'Atelier",
  storiesEnabled: true,
  stories: [
    { kicker: "Pierres", title: "Le saphir ne porte pas que du bleu", imageUrl: "/stones/saphir.png", link: "" },
    { kicker: "Pierres", title: "Rubis : la couleur d’abord", imageUrl: "/stones/rubis.png", link: "" },
    { kicker: "Entretien", title: "Vos perles après le parfum", imageUrl: "/stones/perle.png", link: "" },
    { kicker: "Atelier", title: "Une bague se dessine avant de briller", imageUrl: "/bague.png", link: "" },
  ],
  labels: { actu: "Actu", creation: "Création", pierres: "Pierres" },
  viewerImageUrl: "/bague.png",
  buttonLabel: "Voir les bijoux liés",
  buttonLink: "/catalogue",
  animationEnabled: true,
};

export function resolveBlogConfig(raw: any): BlogConfig {
  const c = raw || {};
  return {
    ...DEFAULT_BLOG_CONFIG,
    ...c,
    stories: Array.isArray(c.stories) ? c.stories : DEFAULT_BLOG_CONFIG.stories,
    labels: { ...DEFAULT_BLOG_CONFIG.labels, ...(c.labels || {}) },
  };
}

export function readingMinutes(content: string): number {
  return Math.max(1, Math.round((content || "").trim().split(/\s+/).length / 200));
}
