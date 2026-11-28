import React, { useEffect, useRef, useState } from 'react';
import { Camera, Expand } from 'lucide-react';
import { formatFocalPoint, sanitizeSafeUrl, t } from '../shared/cmsLogic';
import type { Language, PhotoSlot } from '../shared/types';

interface EditorialPhotoProps {
  photo: PhotoSlot;
  lang: Language;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  onClick?: () => void;
  showProvisionalTag?: boolean;
  grayscaleOverride?: boolean;
  children?: React.ReactNode;
}

export const EditorialPhoto: React.FC<EditorialPhotoProps> = ({
  photo,
  lang,
  className = '',
  imgClassName = '',
  priority = false,
  onClick,
  grayscaleOverride,
  children,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const safeUrl = sanitizeSafeUrl(photo.url);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [safeUrl]);

  const hasImage = Boolean(safeUrl) && !failed;
  const isGray = grayscaleOverride ?? Boolean(photo.grayscale);
  const label = t(photo.slotLabel, lang) || t(photo.caption, lang);
  const caption = t(photo.caption, lang);
  const zoom =
    typeof photo.zoom === 'number' && Number.isFinite(photo.zoom)
      ? Math.min(3, Math.max(1, photo.zoom))
      : 1;
  const focalPos = formatFocalPoint(photo.focalX, photo.focalY);

  const interactiveClasses = onClick
    ? 'group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-2'
    : '';

  const content = (
    <>
      {hasImage ? (
        <>
          <img
            ref={imgRef}
            src={safeUrl}
            alt={caption || label || 'Joves de Vidreres CFS'}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : undefined}
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            style={{
              objectPosition: focalPos,
              transformOrigin: focalPos,
              transform: zoom > 1 ? `scale(${zoom})` : undefined,
            }}
            className={`h-full w-full ${
              photo.objectFit === 'contain' ? 'object-contain' : 'object-cover'
            } transition-opacity duration-500 ease-out ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${isGray ? 'grayscale contrast-125' : ''} ${
              onClick && zoom === 1 ? 'transition-transform duration-700 group-hover:scale-[1.03]' : ''
            } ${imgClassName}`}
          />
          {!loaded && (
            <div
              className={`absolute inset-0 ${photo.objectFit === 'contain' ? 'bg-black' : 'bg-[#0E0E0E]'}`}
              aria-hidden="true"
            />
          )}
        </>
      ) : (
        /* Ultra-minimal dark athletic placeholder — zero cluttered small text */
        <div
          className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden border border-white/10 p-6 text-center ${
            isGray ? 'bg-[#121212] text-white' : 'bg-[#0D0D0D] text-white'
          }`}
        >
          <Camera className="h-5 w-5 text-[#FFD600]/80" aria-hidden="true" />
          {label && (
            <p className="mt-3 font-display text-xl sm:text-2xl font-bold uppercase tracking-wider text-neutral-300 leading-none">
              {label}
            </p>
          )}
        </div>
      )}

      {/* Subtle expand affordance on clickable gallery photos (no text over photo) */}
      {onClick && hasImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 z-20 flex h-9 w-9 items-center justify-center bg-black/75 text-[#FFD600] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        >
          <Expand className="h-4 w-4" />
        </div>
      )}

      {children}
    </>
  );

  const bgSurface = photo.objectFit === 'contain' ? 'bg-black' : 'bg-[#0E0E0E]';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={
          lang === 'ca'
            ? `Ampliar fotografia: ${caption || label}`
            : `Ampliar fotografía: ${caption || label}`
        }
        className={`relative block w-full overflow-hidden ${bgSurface} text-left ${interactiveClasses} ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={`relative overflow-hidden ${bgSurface} ${className}`}>
      {content}
    </div>
  );
};
