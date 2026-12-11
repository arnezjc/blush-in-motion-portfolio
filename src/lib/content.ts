export type Project = { id: string; title: string; kind: string; year: string; imagePath?: string; imageUrl?: string };
export type Social = { label: string; url: string };
export type SiteContent = {
  name: string;
  tagline: string;
  about: string;
  email: string;
  experience: string;
  projectsCount: string;
  extraStatValue: string;
  extraStatLabel: string;
  socials: Social[];
  projects: Project[];
};

export const defaultContent: SiteContent = {
  name: "Arnish De",
  tagline: "Portfolio ’26",
  about: "I make design that shouts, posters that stick, and brands people remember.",
  email: "hello@arnishde.com",
  experience: "2",
  projectsCount: "∞",
  extraStatValue: "∞",
  extraStatLabel: "Coffee",
  socials: [
    { label: "Instagram", url: "" },
    { label: "Behance", url: "" },
    { label: "LinkedIn", url: "" },
  ],
  projects: [
    { id: "p1", title: "Neon Riot", kind: "Gig poster series", year: "2026" },
    { id: "p2", title: "Saffron & Co", kind: "Brand identity", year: "2025" },
    { id: "p3", title: "Static Bloom", kind: "Album artwork", year: "2025" },
    { id: "p4", title: "Kolkata Nights", kind: "Editorial zine", year: "2024" },
  ],
};

export function mergeContent(raw: unknown): SiteContent {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<SiteContent>;
  return { ...defaultContent, ...r };
}
