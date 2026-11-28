export type Language = 'ca' | 'es';

export interface LocalizedText {
  ca: string;
  es: string;
}

export interface PhotoSlot {
  id: string;
  url: string; // Empty string means bespoke editorial provisional frame
  focalX: number; // 0-100 percentage
  focalY: number; // 0-100 percentage
  zoom?: number; // 1.0 - 3.0 framing scale (default 1)
  caption: LocalizedText;
  slotLabel: LocalizedText;
  isProvisional: boolean;
  aspect?: 'landscape' | 'portrait' | 'square' | 'wide';
  category?: string;
  grayscale?: boolean;
  objectFit?: 'cover' | 'contain';
}

export interface Player {
  id: string;
  name: string;
  dorsal: string;
  position: LocalizedText;
  photo: PhotoSlot;
  isProvisionalSlot?: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  role: LocalizedText;
  photo: PhotoSlot;
  isProvisionalSlot?: boolean;
}

export interface ClubValue {
  id: string;
  title: string; // AMISTAT., ROCK AND ROLL., PASSIÓ., VIDRERES.
  subtitle: LocalizedText;
  description: LocalizedText;
  photo: PhotoSlot;
  styleMode: 'bw' | 'color-yellow';
}

export interface ClubStat {
  id: string;
  value: string;
  label: LocalizedText;
}

export type MilestoneType = 'title' | 'promotion' | 'category';

export interface Milestone {
  id: string;
  season: string;
  type: MilestoneType;
  title: LocalizedText;
  description: LocalizedText;
  mainPhoto: PhotoSlot;
  gallery: PhotoSlot[];
}

export interface TimelineEntry {
  id: string;
  eraId: string;
  yearLabel: string;
  title: LocalizedText;
  description: LocalizedText;
  photo: PhotoSlot;
  isPending?: boolean;
}

export interface TimelineEra {
  id: string;
  index: string;
  title: LocalizedText;
  subtitle: LocalizedText;
}

export interface SocialActivity {
  id: string;
  title: LocalizedText;
  category: LocalizedText;
  description: LocalizedText;
  photo: PhotoSlot;
  dateLabel?: string;
}

export interface PhotographerFeature {
  name: string;
  eyebrow: LocalizedText;
  title: LocalizedText;
  text: LocalizedText;
  instagramUrl: string;
  instagramHandle: string;
  photo: PhotoSlot;
}

export interface Sponsor {
  id: string;
  name: string;
  tier: LocalizedText;
  websiteUrl: string;
  logoUrl: string;
  isProvisional?: boolean;
}

export type MemberBenefitIcon = 'scarf' | 'shirt' | 'card' | 'catering' | 'info' | 'events';

export interface MemberBenefit {
  id: string;
  icon: MemberBenefitIcon;
  title: LocalizedText;
  description: LocalizedText;
  photo: PhotoSlot;
}

export interface SiteContent {
  version: number;
  updatedAt: string;
  general: {
    clubName: string; // Official immutable brand: Joves de Vidreres CFS
    foundedYear: string; // 2004
    mottoLine1: string; // ASSU, ASSU, ASSU...
    mottoLine2: string; // TENIM UN EQUIPASSU.
    crestUrl: string; // Empty string uses official provisional geometric SVG crest
    instagramUrl: string;
    instagramHandle: string;
    contactEmail: string;
    venueName: string;
    venueQuery: string;
    venueAddress: LocalizedText;
  };
  seo: {
    title: LocalizedText;
    description: LocalizedText;
  };
  nav: {
    club: LocalizedText;
    palmares: LocalizedText;
    historia: LocalizedText;
    vidreres: LocalizedText;
    socis: LocalizedText;
  };
  clubPage: {
    heroTitle: string;
    heroPhoto: PhotoSlot;
    scrollIndicator: LocalizedText;
    aboutTitle: LocalizedText;
    aboutParagraphs: LocalizedText[];
    aboutHighlight: LocalizedText;
    aboutPhotos: PhotoSlot[];
    team: {
      sectionTitle: LocalizedText;
      season: string;
      category: LocalizedText;
      teamPhoto: PhotoSlot;
      players: Player[];
      staff: StaffMember[];
    };
    valuesTitle: LocalizedText;
    values: ClubValue[];
    statsTitle: LocalizedText;
    stats: ClubStat[];
    galleryTitle: LocalizedText;
    gallerySubtitle: LocalizedText;
    gallery: PhotoSlot[];
    sponsorsTitle: LocalizedText;
    sponsorsSubtitle: LocalizedText;
    sponsors: Sponsor[];
    socialHeading: LocalizedText;
    socialSubtext: LocalizedText;
    socialButton: LocalizedText;
    socialPhoto: PhotoSlot;
  };
  palmaresPage: {
    heroTitle: LocalizedText;
    heroSubtitle: LocalizedText;
    heroPhoto: PhotoSlot;
    stats: ClubStat[];
    introTitle: LocalizedText;
    introText: LocalizedText;
    milestonesTitle: LocalizedText;
    milestones: Milestone[];
    documentedLeaguesTotal: number;
    documentedPromotionsTotal: number;
  };
  historiaPage: {
    heroTitle: LocalizedText;
    heroSubtitle: LocalizedText;
    heroArchivePhoto: PhotoSlot;
    heroCurrentPhoto: PhotoSlot;
    originsHeading: LocalizedText;
    originsText: LocalizedText;
    timelineTitle: LocalizedText;
    eras: TimelineEra[];
    entries: TimelineEntry[];
    quotes: LocalizedText[];
  };
  vidreresPage: {
    heroTitleLine1: LocalizedText;
    heroTitleLine2: LocalizedText;
    heroPhoto: PhotoSlot;
    connectionTitle: LocalizedText;
    connectionParagraphs: LocalizedText[];
    connectionPhoto: PhotoSlot;
    pavelloTitle: LocalizedText;
    pavelloSubtitle: LocalizedText;
    pavelloDescription: LocalizedText;
    pavelloPhotos: PhotoSlot[];
    peopleTitle: LocalizedText;
    peopleDescription: LocalizedText;
    peoplePhotos: PhotoSlot[];
    beyondTitle: LocalizedText;
    beyondDescription: LocalizedText;
    activities: SocialActivity[];
    galleryTitle: LocalizedText;
    gallery: PhotoSlot[];
    photographer: PhotographerFeature;
    closingLine1: LocalizedText;
    closingLine2: LocalizedText;
    closingPhoto: PhotoSlot;
  };
  socisPage: {
    heroEyebrow: LocalizedText;
    heroTitleLine1: LocalizedText;
    heroTitleLine2: LocalizedText;
    heroPhoto: PhotoSlot;
    meaningTitle: LocalizedText;
    meaningParagraphs: LocalizedText[];
    priceEyebrow: LocalizedText;
    priceValue: string;
    pricePeriod: LocalizedText;
    priceNote: LocalizedText;
    benefitsTitle: LocalizedText;
    benefitsSubtitle: LocalizedText;
    benefits: MemberBenefit[];
    ctaLine1: LocalizedText;
    ctaLine2: LocalizedText;
    ctaButton: LocalizedText;
  };
  legal: {
    legalNoticeTitle: LocalizedText;
    legalNoticeBody: LocalizedText;
    privacyTitle: LocalizedText;
    privacyBody: LocalizedText;
    cookiesTitle: LocalizedText;
    cookiesBody: LocalizedText;
  };
}

export interface MediaAsset {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  altCa: string;
  altEs: string;
  category: string;
  createdAt: string;
}

export interface AuthStatus {
  configured: boolean;
  mode: 'env' | 'db' | 'claim';
}
