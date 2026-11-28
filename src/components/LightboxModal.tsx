import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { formatFocalPoint, sanitizeSafeUrl, t } from '../shared/cmsLogic';

export const LightboxModal: React.FC = () => {
  const { lightbox, closeLightbox, setLightboxIndex, lang } = useSite();

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') setLightboxIndex(lightbox.index + 1);
      if (e.key === 'ArrowLeft') setLightboxIndex(lightbox.index - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightbox, closeLightbox, setLightboxIndex]);

  if (!lightbox) return null;

  const current = lightbox.photos[lightbox.index];
  if (!current) return null;

  const safeUrl = sanitizeSafeUrl(current.url);
  const caption = t(current.caption, lang) || t(current.slotLabel, lang);
  const hasMultiple = lightbox.photos.length > 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'ca' ? 'Visor de fotografia' : 'Visor de fotografía'}
      className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white backdrop-blur-md"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <div className="flex items-center gap-4 text-xs font-mono tracking-wider text-neutral-400 tabular-nums">
          <span className="text-[#FFD600]">
            {String(lightbox.index + 1).padStart(2, '0')} /{' '}
            {String(lightbox.photos.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate max-w-[55vw]">{t(current.slotLabel, lang)}</span>
        </div>

        <button
          type="button"
          onClick={closeLightbox}
          aria-label={lang === 'ca' ? 'Tancar visor' : 'Cerrar visor'}
          className="flex h-11 w-11 items-center justify-center border border-white/20 text-white transition-colors hover:border-[#FFD600] hover:bg-[#FFD600] hover:text-black focus-visible:outline-2 focus-visible:outline-[#FFD600]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Image Area */}
      <div className="relative flex flex-1 items-center justify-center px-4 py-6 sm:px-16">
        {hasMultiple && (
          <button
            type="button"
            onClick={() => setLightboxIndex(lightbox.index - 1)}
            aria-label={lang === 'ca' ? 'Fotografia anterior' : 'Fotografía anterior'}
            className="absolute left-3 sm:left-6 z-10 flex h-12 w-12 items-center justify-center bg-black/75 border border-white/20 text-white transition-colors hover:border-[#FFD600] hover:bg-[#FFD600] hover:text-black"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <div className="flex max-h-[75vh] max-w-5xl flex-col items-center justify-center">
          {safeUrl ? (
            <img
              src={safeUrl}
              alt={caption}
              referrerPolicy="no-referrer"
              style={{ objectPosition: formatFocalPoint(current.focalX, current.focalY) }}
              className={`max-h-[72vh] w-auto max-w-full object-contain ${
                current.grayscale ? 'grayscale contrast-125' : ''
              }`}
            />
          ) : (
            <div className="flex h-80 w-full min-w-[300px] sm:min-w-[560px] flex-col items-center justify-center border border-white/15 bg-[#101010] p-10 text-center">
              <p className="font-mono text-xs tracking-widest text-[#FFD600]">
                {lang === 'ca' ? 'IMATGE PROVISIONAL' : 'IMAGEN PROVISIONAL'}
              </p>
              <p className="mt-3 font-display text-3xl font-extrabold uppercase text-white">
                {t(current.slotLabel, lang)}
              </p>
              <p className="mt-2 max-w-md text-sm text-neutral-400">
                {lang === 'ca'
                  ? 'Pendent de substituir per una fotografia oficial del club des del panell d’administració.'
                  : 'Pendiente de sustituir por una fotografía oficial del club desde el panel de administración.'}
              </p>
            </div>
          )}
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={() => setLightboxIndex(lightbox.index + 1)}
            aria-label={lang === 'ca' ? 'Fotografia següent' : 'Fotografía siguiente'}
            className="absolute right-3 sm:right-6 z-10 flex h-12 w-12 items-center justify-center bg-black/75 border border-white/20 text-white transition-colors hover:border-[#FFD600] hover:bg-[#FFD600] hover:text-black"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Caption Footer */}
      <div className="border-t border-white/10 px-6 py-4 text-center">
        <p className="text-sm text-neutral-200">{caption}</p>
        {current.isProvisional && (
          <p className="mt-1 text-xs font-mono text-[#FFD600]/80">
            {lang === 'ca'
              ? 'Imatge provisional · Editable al panell d’administració'
              : 'Imagen provisional · Editable en el panel de administración'}
          </p>
        )}
      </div>
    </div>
  );
};
