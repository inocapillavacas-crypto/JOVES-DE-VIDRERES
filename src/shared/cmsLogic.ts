import type { Language, LocalizedText, Milestone, SiteContent } from './types.ts';
import {
  createDefaultSiteContent,
  OFFICIAL_CLUB_NAME,
  OFFICIAL_MOTTO_LINE_1,
  OFFICIAL_MOTTO_LINE_2,
} from './defaultContent.ts';

/**
 * Resolve a localized string for the active language, with Catalan fallback.
 */
export function t(value: LocalizedText | undefined, lang: Language): string {
  if (!value) return '';
  return (value[lang] ?? value.ca ?? value.es ?? '').trim();
}

/**
 * Clamp focal point percentage into [0, 100] and format CSS object-position.
 */
export function formatFocalPoint(focalX?: number, focalY?: number): string {
  const x = Number.isFinite(focalX) ? Math.min(100, Math.max(0, Math.round(focalX!))) : 50;
  const y = Number.isFinite(focalY) ? Math.min(100, Math.max(0, Math.round(focalY!))) : 50;
  return `${x}% ${y}%`;
}

/**
 * Sanitize external or relative URLs to block javascript:, vbscript:, and data: XSS vectors.
 */
export function sanitizeSafeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Allow safe root-relative paths (e.g. /uploads/..., /src/assets/...)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Reorder an immutable array by moving an item from fromIndex to toIndex.
 */
export function reorderItems<T>(items: readonly T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return [...items];
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

/**
 * Count documented leagues and promotions in the Palmarès milestones list.
 */
export function countMilestones(milestones: readonly Milestone[]): {
  titles: number;
  promotions: number;
  categories: number;
} {
  let titles = 0;
  let promotions = 0;
  let categories = 0;
  for (const item of milestones) {
    if (item.type === 'title') titles += 1;
    else if (item.type === 'promotion') promotions += 1;
    else if (item.type === 'category') categories += 1;
  }
  return { titles, promotions, categories };
}

/**
 * Extract the starting 4-digit year from a season string (e.g. "2014/2015" or "2021-2022" -> 2014 / 2021).
 */
export function parseSeasonStartYear(season: string | undefined): number {
  if (!season) return Number.POSITIVE_INFINITY;
  const match = season.match(/\b(19\d{2}|20\d{2})\b/);
  return match ? Number.parseInt(match[1], 10) : Number.POSITIVE_INFINITY;
}

/**
 * Return a new array of Palmarès milestones sorted chronologically from oldest to newest,
 * preserving each milestone's photos, titles, and descriptions intact.
 */
export function sortMilestonesChronologically(milestones: readonly Milestone[]): Milestone[] {
  return milestones
    .map((item, index) => ({ item, index, year: parseSeasonStartYear(item.season) }))
    .sort((a, b) => (a.year !== b.year ? a.year - b.year : a.index - b.index))
    .map((entry) => entry.item);
}

/**
 * Deep-merge and sanitize incoming CMS content so mandatory club identity
 * (official name and Catalan motto) and safe URLs are always guaranteed.
 */
export function sanitizeSiteContent(raw: unknown): SiteContent {
  const defaults = createDefaultSiteContent();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const candidate = raw as Partial<SiteContent>;

  const merged: SiteContent = {
    ...defaults,
    ...candidate,
    version: typeof candidate.version === 'number' && candidate.version > 0 ? candidate.version : defaults.version,
    updatedAt: new Date().toISOString(),
    general: {
      ...defaults.general,
      ...(candidate.general ?? {}),
      // Enforce immutable club identity and Catalan motto regardless of language
      clubName: OFFICIAL_CLUB_NAME,
      mottoLine1: OFFICIAL_MOTTO_LINE_1,
      mottoLine2: OFFICIAL_MOTTO_LINE_2,
      crestUrl: sanitizeSafeUrl(candidate.general?.crestUrl ?? defaults.general.crestUrl),
      instagramUrl:
        sanitizeSafeUrl(candidate.general?.instagramUrl ?? defaults.general.instagramUrl) ||
        defaults.general.instagramUrl,
    },
    seo: {
      ...defaults.seo,
      ...(candidate.seo ?? {}),
    },
    nav: {
      ...defaults.nav,
      ...(candidate.nav ?? {}),
      socis: {
        ...defaults.nav.socis,
        ...(candidate.nav?.socis ?? {}),
      },
    },
    clubPage: {
      ...defaults.clubPage,
      ...(candidate.clubPage ?? {}),
      team: {
        ...defaults.clubPage.team,
        ...(candidate.clubPage?.team ?? {}),
      },
    },
    palmaresPage: {
      ...defaults.palmaresPage,
      ...(candidate.palmaresPage ?? {}),
    },
    historiaPage: {
      ...defaults.historiaPage,
      ...(candidate.historiaPage ?? {}),
    },
    vidreresPage: {
      ...defaults.vidreresPage,
      ...(candidate.vidreresPage ?? {}),
      photographer: {
        ...defaults.vidreresPage.photographer,
        ...(candidate.vidreresPage?.photographer ?? {}),
        instagramUrl:
          sanitizeSafeUrl(
            candidate.vidreresPage?.photographer?.instagramUrl ??
              defaults.vidreresPage.photographer.instagramUrl
          ) || defaults.vidreresPage.photographer.instagramUrl,
        photo: {
          ...defaults.vidreresPage.photographer.photo,
          ...(candidate.vidreresPage?.photographer?.photo ?? {}),
        },
      },
    },
    socisPage: {
      ...defaults.socisPage,
      ...(candidate.socisPage ?? {}),
      heroPhoto: {
        ...defaults.socisPage.heroPhoto,
        ...(candidate.socisPage?.heroPhoto ?? {}),
      },
      benefits:
        Array.isArray(candidate.socisPage?.benefits) && candidate.socisPage.benefits.length > 0
          ? candidate.socisPage.benefits
          : defaults.socisPage.benefits,
    },
    legal: {
      ...defaults.legal,
      ...(candidate.legal ?? {}),
      cookiesTitle: {
        ...defaults.legal.cookiesTitle,
        ...(candidate.legal?.cookiesTitle ?? {}),
      },
      cookiesBody: {
        ...defaults.legal.cookiesBody,
        ...(candidate.legal?.cookiesBody ?? {}),
      },
    },
  };

  // Sanitize sponsor website & logo URLs
  if (Array.isArray(merged.clubPage.sponsors)) {
    merged.clubPage.sponsors = merged.clubPage.sponsors.map((sp) => ({
      ...sp,
      websiteUrl: sanitizeSafeUrl(sp.websiteUrl),
      logoUrl: sanitizeSafeUrl(sp.logoUrl),
    }));
  }

  // Ensure Palmarès milestones are always ordered chronologically (oldest to newest)
  if (Array.isArray(merged.palmaresPage.milestones)) {
    merged.palmaresPage.milestones = sortMilestonesChronologically(
      merged.palmaresPage.milestones
    );
  }

  return merged;
}

/**
 * Build a safe Google Maps Directions URL from a venue query or place name (100% free, no API key).
 */
export function buildDirectionsUrl(query: string, placeUri?: string | null): string {
  if (placeUri) {
    const safe = sanitizeSafeUrl(placeUri);
    if (safe) return safe;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query || 'Pavelló Municipal de Vidreres, Girona')}`;
}

/**
 * Build a keyless, 100% free localized Google Maps embed URL without any API key or billing account.
 */
export function buildMapEmbedUrl(query: string, lang: Language): string {
  const cleanQuery = (query || '').trim() || 'Pavelló Municipal de Vidreres, Girona';
  const hl = lang === 'es' ? 'es' : 'ca';
  return `https://maps.google.com/maps?q=${encodeURIComponent(cleanQuery)}&t=&z=16&ie=UTF8&iwloc=&hl=${hl}&output=embed`;
}
