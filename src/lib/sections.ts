import type { ContentTabSlug, SectionPresentation } from './api/types';

export interface SectionDefinition {
  key: string;
  label: string;
  description: string;
  presentation: SectionPresentation;
}

export type ContentTabKind = 'DISCOVER' | 'TECHNOLOGY' | 'DEVELOPMENT' | 'SECURITY';

export interface TabDefinition {
  slug: ContentTabSlug;
  /** The server's `SourceKind` value for this tab. */
  kind: ContentTabKind;
  label: string;
  description: string;
  /** Maximum items the API keeps per section. */
  limit: number;
  sections: SectionDefinition[];
}

/**
 * Mirrors the server's content hierarchy. The API also returns these labels and descriptions,
 * so this copy is only used for navigation and for the first paint before data arrives.
 */
export const CONTENT_TABS: TabDefinition[] = [
  {
    slug: 'discover',
    kind: 'DISCOVER',
    label: 'Discover',
    description: 'Hackathons, contests, open source and the shows worth your commute.',
    limit: 30,
    sections: [
      { key: 'hackathons', label: 'Hackathons', description: 'Weekend builds, online jams and open challenges.', presentation: 'event' },
      { key: 'contests', label: 'Coding Contests', description: 'Timed rounds on LeetCode, CodeChef and Codeforces.', presentation: 'event' },
      { key: 'ctf', label: 'CTF', description: 'Security competitions from around the world.', presentation: 'event' },
      { key: 'youtube', label: 'YouTube', description: 'What developers are watching this week.', presentation: 'video' },
      { key: 'open-source', label: 'Open Source Trends', description: 'Projects people are starring.', presentation: 'repository' },
      { key: 'hugging-face', label: 'Hugging Face', description: 'Models and datasets people keep reaching for.', presentation: 'model' },
      { key: 'podcasts', label: 'Podcasts', description: 'Long conversations with the people behind the tools.', presentation: 'podcast' },
    ],
  },
  {
    slug: 'technology',
    kind: 'TECHNOLOGY',
    label: 'Technology',
    description: "The industry as it's being reported, and the people talking about it.",
    limit: 60,
    sections: [
      { key: 'news', label: 'News', description: "The industry, as it's being reported.", presentation: 'article' },
      { key: 'communities', label: 'Communities', description: 'Where developers talk shop.', presentation: 'article' },
      { key: 'indian-tech', label: 'Indian Tech', description: 'The Indian technology and startup press.', presentation: 'article' },
    ],
  },
  {
    slug: 'development',
    kind: 'DEVELOPMENT',
    label: 'Development',
    description: 'How systems are built, and what the people building them are learning.',
    limit: 60,
    sections: [
      { key: 'architecture', label: 'Software Architecture', description: 'How systems get designed, and why.', presentation: 'article' },
      { key: 'platforms', label: 'Developer Platforms', description: 'Releases and guidance from the platforms you build on.', presentation: 'article' },
      { key: 'ai-engineering', label: 'AI Engineering', description: 'Building with models, in practice.', presentation: 'article' },
      { key: 'research-labs', label: 'Research Labs', description: 'What the labs are working on.', presentation: 'article' },
      { key: 'papers', label: 'Research Papers', description: 'Papers with momentum behind them.', presentation: 'paper' },
    ],
  },
  {
    slug: 'security',
    kind: 'SECURITY',
    label: 'Security',
    description: 'Breaches, advisories and the research that lands before the patch.',
    limit: 40,
    sections: [
      { key: 'news', label: 'News', description: 'Breaches, vulnerabilities and the people covering them.', presentation: 'article' },
      { key: 'threat-intel', label: 'Threat Intelligence', description: 'What defenders are seeing.', presentation: 'article' },
      { key: 'advisories', label: 'Advisories', description: 'Official notices worth acting on.', presentation: 'article' },
    ],
  },
];

export const TAB_PATHS: Record<ContentTabSlug, string> = {
  discover: '/discover',
  technology: '/technology',
  development: '/development',
  security: '/security',
};

export const tabBySlug = (slug: string): TabDefinition | undefined =>
  CONTENT_TABS.find((tab) => tab.slug === slug);

export const sectionOf = (tab: string, section: string): SectionDefinition | undefined =>
  tabBySlug(tab)?.sections.find((entry) => entry.key === section);

const PLATFORM_LABELS: Record<string, string> = {
  youtube: 'YouTube',
  github: 'GitHub',
  huggingface: 'Hugging Face',
  paperswithcode: 'Papers with Code',
  podcast: 'Podcast',
  leetcode: 'LeetCode',
  codechef: 'CodeChef',
  codeforces: 'Codeforces',
  ctftime: 'CTFtime',
  unstop: 'Unstop',
  devpost: 'Devpost',
  devfolio: 'Devfolio',
  hackerearth: 'HackerEarth',
  mlh: 'MLH',
};

export function platformLabel(value: unknown): string | null {
  if (typeof value !== 'string' || !value) return null;
  // `generic` is what an adapter writes when it has no platform to name. A badge reading
  // "External" tells the reader nothing, so it is treated as absent.
  if (value === 'generic') return null;
  return PLATFORM_LABELS[value] ?? value;
}

/** Human-readable metadata values coming from the external sources. */
export function numberMeta(metadata: Record<string, unknown> | null, key: string): number | null {
  const value = metadata?.[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function stringMeta(metadata: Record<string, unknown> | null, key: string): string | null {
  const value = metadata?.[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

export function stringListMeta(
  metadata: Record<string, unknown> | null,
  key: string,
): string[] {
  const value = metadata?.[key];
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is string => typeof entry === 'string');
}
