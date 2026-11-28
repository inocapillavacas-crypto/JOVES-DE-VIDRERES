import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createDefaultSiteContent } from '../shared/defaultContent';
import { t } from '../shared/cmsLogic';
import type { Language, PhotoSlot, SiteContent } from '../shared/types';
import { fetchPublishedContent } from '../services/api';

interface LightboxState {
  photos: PhotoSlot[];
  index: number;
}

interface SiteContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  content: SiteContent;
  publishedContent: SiteContent;
  isPreviewMode: boolean;
  startPreview: (draft: SiteContent) => void;
  stopPreview: () => void;
  refreshPublished: () => Promise<void>;
  loading: boolean;
  lightbox: LightboxState | null;
  openLightbox: (photos: PhotoSlot[], index?: number) => void;
  closeLightbox: () => void;
  setLightboxIndex: (index: number) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

const LANG_STORAGE_KEY = 'jdv_cfs_lang';

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ca' || saved === 'es') return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'ca';
}

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);
  const [publishedContent, setPublishedContent] = useState<SiteContent>(() =>
    createDefaultSiteContent()
  );
  const [previewDraft, setPreviewDraft] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const refreshPublished = useCallback(async () => {
    try {
      const data = await fetchPublishedContent();
      if (data && typeof data === 'object' && 'general' in data) {
        setPublishedContent(data);
      }
    } catch {
      // Static-only standalone deployment: bundled defaultContent renders cleanly with zero backend dependency
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublished();
  }, [refreshPublished]);

  const activeContent = previewDraft ?? publishedContent;

  // Keep HTML lang attribute and SEO meta tags synced with language & CMS content
  useEffect(() => {
    document.documentElement.lang = lang;
    const seoTitle = t(activeContent.seo.title, lang);
    const seoDesc = t(activeContent.seo.description, lang);
    if (seoTitle) {
      document.title = seoTitle;
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', seoTitle);
    }
    if (seoDesc) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', seoDesc);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', seoDesc);
    }
  }, [lang, activeContent.seo]);

  const startPreview = useCallback((draft: SiteContent) => {
    setPreviewDraft(draft);
  }, []);

  const stopPreview = useCallback(() => {
    setPreviewDraft(null);
  }, []);

  const openLightbox = useCallback((photos: PhotoSlot[], index = 0) => {
    if (!photos.length) return;
    setLightbox({ photos, index: Math.max(0, Math.min(index, photos.length - 1)) });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox(null);
  }, []);

  const setLightboxIndex = useCallback((index: number) => {
    setLightbox((prev) => {
      if (!prev) return null;
      const nextIndex = (index + prev.photos.length) % prev.photos.length;
      return { ...prev, index: nextIndex };
    });
  }, []);

  const value = useMemo<SiteContextValue>(
    () => ({
      lang,
      setLang,
      content: activeContent,
      publishedContent,
      isPreviewMode: previewDraft !== null,
      startPreview,
      stopPreview,
      refreshPublished,
      loading,
      lightbox,
      openLightbox,
      closeLightbox,
      setLightboxIndex,
    }),
    [
      lang,
      setLang,
      activeContent,
      publishedContent,
      previewDraft,
      startPreview,
      stopPreview,
      refreshPublished,
      loading,
      lightbox,
      openLightbox,
      closeLightbox,
      setLightboxIndex,
    ]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
};

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
