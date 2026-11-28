import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Instagram } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { sanitizeSafeUrl, t } from '../shared/cmsLogic';
import {
  OFFICIAL_PHOTOGRAPHER_INSTAGRAM_HANDLE,
  OFFICIAL_PHOTOGRAPHER_INSTAGRAM_URL,
} from '../shared/defaultContent';
import { EditorialPhoto } from '../components/EditorialPhoto';
import { PavelloMap } from '../components/PavelloMap';

export const VidreresPage: React.FC = () => {
  const { content, lang, openLightbox } = useSite();
  const { vidreresPage, general } = content;
  const photographer = vidreresPage.photographer;
  const photographerInstagramUrl =
    sanitizeSafeUrl(photographer?.instagramUrl) || OFFICIAL_PHOTOGRAPHER_INSTAGRAM_URL;
  const photographerHandle =
    photographer?.instagramHandle || OFFICIAL_PHOTOGRAPHER_INSTAGRAM_HANDLE;

  return (
    <div className="bg-black text-white">
      {/* 1. PANORAMIC PORTADA — EL NOSTRE POBLE. EL NOSTRE ORGULL. */}
      <section className="relative flex min-h-[78vh] w-full items-end overflow-hidden bg-black">
        <div className="absolute inset-0">
          <EditorialPhoto
            photo={vidreresPage.heroPhoto}
            lang={lang}
            priority
            className="h-full w-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/25"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-28 pb-16 sm:px-8 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <h1 className="font-display text-5xl sm:text-8xl lg:text-[9rem] font-extrabold uppercase tracking-tight leading-[0.86] text-white">
              <span className="block">{t(vidreresPage.heroTitleLine1, lang)}</span>
              <span className="block text-[#FFD600]">{t(vidreresPage.heroTitleLine2, lang)}</span>
            </h1>
          </motion.div>
        </div>
      </section>

      {/* 2. VIDRERES I ELS JOVES */}
      <section className="bg-white text-black py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <h2 className="font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-tight leading-[0.9]">
                {t(vidreresPage.connectionTitle, lang)}
              </h2>
              <div className="mt-8 space-y-5 max-w-xl text-base sm:text-lg leading-relaxed text-neutral-700">
                {vidreresPage.connectionParagraphs.map((p, idx) => (
                  <p key={idx} className={idx === 1 ? 'font-medium text-black' : ''}>
                    {t(p, lang)}
                  </p>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <EditorialPhoto
                photo={vidreresPage.connectionPhoto}
                lang={lang}
                onClick={() => openLightbox([vidreresPage.connectionPhoto], 0)}
                className="aspect-[4/4] sm:aspect-[4/5] w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. EL NOSTRE PAVELLÓ — CASA NOSTRA. + Live Google Maps Platform */}
      <section className="bg-[#0A0A0A] text-white py-24 sm:py-32 border-t border-white/10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs tracking-[0.22em] text-[#FFD600] uppercase">
                {t(vidreresPage.pavelloSubtitle, lang)}
              </p>
              <h2 className="mt-2 font-display text-5xl sm:text-8xl font-extrabold uppercase tracking-tight leading-[0.88] text-white">
                {t(vidreresPage.pavelloTitle, lang)}
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-base sm:text-lg leading-relaxed text-neutral-300">
                {t(vidreresPage.pavelloDescription, lang)}
              </p>
            </div>
          </div>

          {/* Pavilion, Matches & Stands Photos */}
          <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {vidreresPage.pavelloPhotos[0] && (
              <div className="lg:col-span-7">
                <EditorialPhoto
                  photo={vidreresPage.pavelloPhotos[0]}
                  lang={lang}
                  onClick={() => openLightbox(vidreresPage.pavelloPhotos, 0)}
                  className="aspect-[16/10] w-full"
                />
              </div>
            )}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              {vidreresPage.pavelloPhotos.slice(1).map((photo, idx) => (
                <EditorialPhoto
                  key={photo.id}
                  photo={photo}
                  lang={lang}
                  onClick={() => openLightbox(vidreresPage.pavelloPhotos, idx + 1)}
                  className="aspect-[16/9] w-full"
                />
              ))}
            </div>
          </div>

          {/* Interactive Google Maps Component */}
          <div className="mt-12">
            <PavelloMap
              venueName={general.venueName}
              venueQuery={general.venueQuery}
              lang={lang}
            />
          </div>
        </div>
      </section>

      {/* 4. LA NOSTRA GENT — Yellow High-Energy Community Spread */}
      <section className="bg-[#FFD600] text-black py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tight leading-[0.88]">
                {t(vidreresPage.peopleTitle, lang)}
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-lg sm:text-xl font-medium leading-relaxed text-black/85">
                {t(vidreresPage.peopleDescription, lang)}
              </p>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12">
            {vidreresPage.peoplePhotos[0] && (
              <div className="md:col-span-7">
                <EditorialPhoto
                  photo={vidreresPage.peoplePhotos[0]}
                  lang={lang}
                  onClick={() => openLightbox(vidreresPage.peoplePhotos, 0)}
                  className="aspect-[16/10] w-full"
                />
              </div>
            )}
            {vidreresPage.peoplePhotos[1] && (
              <div className="md:col-span-5">
                <EditorialPhoto
                  photo={vidreresPage.peoplePhotos[1]}
                  lang={lang}
                  onClick={() => openLightbox(vidreresPage.peoplePhotos, 1)}
                  className="aspect-[4/3] md:h-full w-full"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. MÉS ENLLÀ DEL FUTBOL SALA — Social Activities & Collaborations */}
      <section className="bg-black text-white py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            <h2 className="font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-tight leading-[0.9]">
              {t(vidreresPage.beyondTitle, lang)}
            </h2>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-neutral-300">
              {t(vidreresPage.beyondDescription, lang)}
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3">
            {vidreresPage.activities.map((activity) => (
              <article key={activity.id} className="flex flex-col border-t border-white/15 pt-6">
                <EditorialPhoto
                  photo={activity.photo}
                  lang={lang}
                  onClick={() => openLightbox([activity.photo], 0)}
                  className="aspect-[16/10] w-full"
                />
                <p className="mt-5 font-mono text-xs tracking-widest text-[#FFD600] uppercase">
                  {t(activity.category, lang)}
                  {activity.dateLabel ? ` · ${activity.dateLabel}` : ''}
                </p>
                <h3 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white">
                  {t(activity.title, lang)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                  {t(activity.description, lang)}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. GALERIA DE VIDRERES */}
      <section className="bg-[#0E0E0E] text-white py-24 sm:py-28 border-t border-white/10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <h2 className="font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-tight leading-[0.9]">
            {t(vidreresPage.galleryTitle, lang)}
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 auto-rows-[250px]">
            {vidreresPage.gallery.map((photo, idx) => {
              const spanClass =
                idx === 0
                  ? 'sm:col-span-2 lg:col-span-7 lg:row-span-2'
                  : idx === 1
                  ? 'lg:col-span-5 lg:row-span-2'
                  : 'lg:col-span-6 lg:row-span-1';

              return (
                <div key={photo.id} className={spanClass}>
                  <EditorialPhoto
                    photo={photo}
                    lang={lang}
                    onClick={() => openLightbox(vidreresPage.gallery, idx)}
                    className="h-full w-full"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. EL NOSTRE FOTÒGRAF — Stanis */}
      {photographer && (
        <section
          aria-labelledby="vidreres-photographer-heading"
          className="bg-black text-white py-20 sm:py-24 border-t border-white/10"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.6 }}
              className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14"
            >
              {/* Compact Editable Portrait Frame for Stanis */}
              <div className="lg:col-span-4 max-w-sm lg:max-w-none w-full">
                <div className="border border-white/15 bg-black">
                  <EditorialPhoto
                    photo={photographer.photo}
                    lang={lang}
                    onClick={
                      photographer.photo.url
                        ? () => openLightbox([photographer.photo], 0)
                        : undefined
                    }
                    className="aspect-[4/5] w-full bg-black"
                  />
                </div>
              </div>

              {/* Emotive Minimalist Tribute & Direct Instagram Link */}
              <div className="lg:col-span-8 max-w-2xl">
                <p className="font-mono text-xs tracking-[0.24em] text-[#FFD600] uppercase">
                  {t(photographer.eyebrow, lang)}
                </p>
                <h2
                  id="vidreres-photographer-heading"
                  className="mt-3 font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight leading-[0.92] text-white"
                >
                  {t(photographer.title, lang)}
                </h2>
                <p className="mt-6 text-base sm:text-lg leading-relaxed text-neutral-300">
                  {t(photographer.text, lang)}
                </p>
                <div className="mt-8">
                  <a
                    href={photographerInstagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      lang === 'ca'
                        ? `Instagram oficial d'en ${photographer.name || 'Stanis'} (${photographerHandle})`
                        : `Instagram oficial de ${photographer.name || 'Stanis'} (${photographerHandle})`
                    }
                    className="inline-flex items-center gap-3 bg-[#FFD600] px-6 py-3.5 text-xs sm:text-sm font-bold tracking-wider text-black transition-colors hover:bg-white whitespace-nowrap"
                  >
                    <Instagram className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" aria-hidden="true" />
                    <span>{photographerHandle}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* 8. CLOSING BANNER — SOM JOVES. SOM VIDRERES. */}
      <section className="relative flex min-h-[70vh] w-full items-center justify-center overflow-hidden bg-black text-center">
        <div className="absolute inset-0">
          <EditorialPhoto
            photo={vidreresPage.closingPhoto}
            lang={lang}
            className="h-full w-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-black/65"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative z-10 px-5 py-20"
        >
          <h2 className="font-display text-5xl sm:text-8xl lg:text-[9rem] font-extrabold uppercase tracking-tight leading-[0.88] text-white">
            <span className="block">{t(vidreresPage.closingLine1, lang)}</span>
            <span className="block text-[#FFD600]">{t(vidreresPage.closingLine2, lang)}</span>
          </h2>
        </motion.div>
      </section>
    </div>
  );
};
