import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Instagram, Mail } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { sanitizeSafeUrl, t } from '../shared/cmsLogic';
import { OFFICIAL_EMAIL, OFFICIAL_INSTAGRAM_URL } from '../shared/defaultContent';
import { EditorialPhoto } from '../components/EditorialPhoto';

const GALLERY_CATEGORIES = [
  { id: 'all', ca: 'Totes', es: 'Todas' },
  { id: 'partits', ca: 'Partits', es: 'Partidos' },
  { id: 'celebracions', ca: 'Celebracions', es: 'Celebraciones' },
  { id: 'entrenaments', ca: 'Entrenaments', es: 'Entrenamientos' },
  { id: 'aficio', ca: 'Afició', es: 'Afición' },
  { id: 'vestidor', ca: 'Vestidor', es: 'Vestuario' },
  { id: 'historiques', ca: 'Històriques', es: 'Históricas' },
  { id: 'amics', ca: 'Amics', es: 'Amigos' },
];

export const ClubPage: React.FC = () => {
  const { content, lang, openLightbox } = useSite();
  const { clubPage, general } = content;
  const [galleryFilter, setGalleryFilter] = useState<string>('all');

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'all') return clubPage.gallery;
    return clubPage.gallery.filter((item) => item.category === galleryFilter);
  }, [clubPage.gallery, galleryFilter]);

  const safeInstagramUrl =
    sanitizeSafeUrl(general.instagramUrl) || OFFICIAL_INSTAGRAM_URL;
  const contactEmail = general.contactEmail || OFFICIAL_EMAIL;

  const scrollToAbout = () => {
    const el = document.getElementById('qui-som');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-black text-white">
      {/* 1. PORTADA PRINCIPAL — Full-bleed Nike/European club impact */}
      <section className="relative flex min-h-[calc(100vh-4rem)] w-full items-end overflow-hidden bg-black">
        <div className="absolute inset-0">
          <EditorialPhoto
            photo={clubPage.heroPhoto}
            lang={lang}
            priority
            className="h-full w-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/30"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-28 pb-12 sm:px-8 sm:pb-16 lg:px-12">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-9"
            >
              <h1 className="font-display text-[3.8rem] sm:text-8xl lg:text-[8.2rem] font-extrabold uppercase tracking-tight leading-[0.86] text-white">
                {clubPage.heroTitle}
              </h1>

              {/* Official Motto — Always Catalan */}
              <div className="mt-6 sm:mt-8 border-t border-white/20 pt-5 sm:pt-6">
                <p className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight leading-[0.98] text-white">
                  {general.mottoLine1}
                </p>
                <p className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight leading-[0.98] text-[#FFD600]">
                  {general.mottoLine2}
                </p>
              </div>
            </motion.div>

            {/* Graphic 2004 anchor + Scroll indicator */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-end justify-between gap-4 lg:col-span-3 lg:flex-col lg:items-end lg:gap-8"
            >
              <div className="text-left lg:text-right">
                <span className="block font-display text-6xl sm:text-8xl lg:text-9xl font-extrabold leading-none tracking-tighter text-[#FFD600] tabular-nums">
                  {general.foundedYear}
                </span>
              </div>

              <button
                type="button"
                onClick={scrollToAbout}
                className="group inline-flex items-center gap-2.5 border border-white/30 bg-black/55 px-4 sm:px-5 py-2.5 sm:py-3 text-[11px] sm:text-xs font-mono tracking-widest uppercase text-white transition-colors hover:border-[#FFD600] hover:bg-[#FFD600] hover:text-black whitespace-nowrap"
              >
                <span>{t(clubPage.scrollIndicator, lang)}</span>
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. QUI SOM? — White paper editorial contrast with asymmetric photography */}
      <section id="qui-som" className="bg-white text-black py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
            {/* Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.9] text-black">
                  {t(clubPage.aboutTitle, lang)}
                </h2>

                <div className="mt-8 space-y-5 max-w-xl text-base sm:text-lg leading-relaxed text-neutral-700">
                  {clubPage.aboutParagraphs.map((paragraph, idx) => (
                    <p key={idx} className={idx === 2 ? 'font-semibold text-black' : ''}>
                      {t(paragraph, lang)}
                    </p>
                  ))}
                </div>
              </div>

              {/* Highlighted Manifesto Statement */}
              <div className="mt-12 bg-[#FFD600] p-7 sm:p-9 text-black">
                <p className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight leading-[0.98]">
                  {t(clubPage.aboutHighlight, lang)}
                </p>
              </div>
            </motion.div>

            {/* Larger Asymmetric Archival vs Present Photography */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start"
            >
              {clubPage.aboutPhotos[0] && (
                <div className="sm:col-span-7">
                  <EditorialPhoto
                    photo={clubPage.aboutPhotos[0]}
                    lang={lang}
                    onClick={() => openLightbox(clubPage.aboutPhotos, 0)}
                    className="aspect-[4/3] w-full"
                  />
                  <p className="mt-3 text-xs font-mono tracking-wider uppercase text-neutral-500">
                    {t(clubPage.aboutPhotos[0].caption, lang)}
                  </p>
                </div>
              )}

              {clubPage.aboutPhotos[1] && (
                <div className="sm:col-span-5 sm:mt-14">
                  <EditorialPhoto
                    photo={clubPage.aboutPhotos[1]}
                    lang={lang}
                    onClick={() => openLightbox(clubPage.aboutPhotos, 1)}
                    className="aspect-[3/4] w-full"
                  />
                  <p className="mt-3 text-xs font-mono tracking-wider uppercase text-neutral-500">
                    {t(clubPage.aboutPhotos[1].caption, lang)}
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. EL NOSTRE EQUIP — Senior Team 2026/2027 Preferent Catalana */}
      <section className="bg-[#0A0A0A] text-white py-24 sm:py-32 border-t border-white/10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tight leading-[0.9]">
                {t(clubPage.team.sectionTitle, lang)}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-6 font-mono text-sm">
              <div>
                <span className="block text-[11px] tracking-widest text-neutral-500 uppercase">
                  TEMPORADA
                </span>
                <span className="font-display text-2xl sm:text-3xl font-bold text-[#FFD600] tabular-nums">
                  {clubPage.team.season}
                </span>
              </div>
              <span aria-hidden="true" className="h-8 w-px bg-white/15" />
              <div>
                <span className="block text-[11px] tracking-widest text-neutral-500 uppercase">
                  {lang === 'ca' ? 'CATEGORIA' : 'CATEGORÍA'}
                </span>
                <span className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                  {t(clubPage.team.category, lang)}
                </span>
              </div>
            </div>
          </div>

          {/* Official Team Full-Width Photo */}
          <div className="mt-12">
            <EditorialPhoto
              photo={clubPage.team.teamPhoto}
              lang={lang}
              onClick={() => openLightbox([clubPage.team.teamPhoto], 0)}
              className="aspect-[16/10] sm:aspect-[16/9] w-full"
            />
          </div>

          {/* Players Grid — Pro Club Editorial Poster Cards */}
          <div className="mt-20">
            <div className="mb-8 flex items-baseline justify-between">
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-wide text-white">
                {lang === 'ca' ? 'PLANTILLA' : 'PLANTILLA'}
              </h3>
              <span className="font-mono text-xs text-neutral-500 tabular-nums">
                {clubPage.team.players.length}{' '}
                {lang === 'ca' ? 'JUGADORS' : 'JUGADORES'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {clubPage.team.players.map((player) => (
                <article
                  key={player.id}
                  className="group relative flex flex-col bg-[#111111] border border-white/10 transition-colors hover:border-[#FFD600]/60"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden">
                    <EditorialPhoto
                      photo={player.photo}
                      lang={lang}
                      onClick={player.photo.url ? () => openLightbox([player.photo], 0) : undefined}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-4 border-t border-white/10 p-5">
                    <div className="min-w-0">
                      <h4 className="font-display text-2xl font-extrabold uppercase tracking-wide text-white leading-tight">
                        {player.name}
                      </h4>
                      <p className="mt-1 text-xs font-mono text-neutral-400">
                        {t(player.position, lang)}
                      </p>
                    </div>
                    <span className="shrink-0 font-display text-5xl font-extrabold leading-none text-[#FFD600] tabular-nums">
                      {player.dorsal}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Coaching Staff — 3-Column Photo-First Editorial Portrait Cards */}
          <div className="mt-20 border-t border-white/12 pt-14">
            <div className="mb-8 flex items-baseline justify-between">
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-wide text-white">
                {lang === 'ca' ? 'COS TÈCNIC' : 'CUERPO TÉCNICO'}
              </h3>
              <span className="font-mono text-xs text-neutral-500 tabular-nums">
                {clubPage.team.staff.length}{' '}
                {lang === 'ca' ? 'MEMBRES' : 'MIEMBROS'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {clubPage.team.staff.map((member) => (
                <article
                  key={member.id}
                  className="group flex flex-col border border-white/10 bg-[#111111] transition-colors hover:border-[#FFD600]/60"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden">
                    <EditorialPhoto
                      photo={member.photo}
                      lang={lang}
                      onClick={member.photo.url ? () => openLightbox([member.photo], 0) : undefined}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="flex flex-col gap-1 border-t border-white/10 p-5">
                    <p className="font-mono text-xs font-semibold tracking-wider text-[#FFD600] uppercase">
                      {t(member.role, lang)}
                    </p>
                    <h4 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-wide text-white leading-tight">
                      {member.name}
                    </h4>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. ELS NOSTRES VALORS — Photo-Led Alternating B&W and Color+Yellow Editorial Spreads */}
      <section className="bg-black text-white py-24 sm:py-32 border-t border-white/10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-14">
            <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tight leading-[0.9]">
              {t(clubPage.valuesTitle, lang)}
            </h2>
          </div>

          <div className="divide-y divide-white/12">
            {clubPage.values.map((val, idx) => {
              const isReversed = idx % 2 === 1;
              const isBW = val.styleMode === 'bw';

              return (
                <motion.div
                  key={val.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.6 }}
                  className="grid grid-cols-1 items-center gap-8 py-14 lg:grid-cols-12 lg:gap-12"
                >
                  <div
                    className={`flex flex-col justify-center lg:col-span-4 ${
                      isReversed ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    <h3
                      className={`font-display text-6xl sm:text-7xl lg:text-[5.5rem] font-extrabold uppercase tracking-tight leading-[0.86] ${
                        isBW ? 'text-white' : 'text-[#FFD600]'
                      }`}
                    >
                      {val.title}
                    </h3>
                    <p className="mt-5 max-w-md text-base sm:text-lg leading-relaxed text-neutral-300">
                      {t(val.description, lang)}
                    </p>
                  </div>

                  <div
                    className={`lg:col-span-8 ${
                      isReversed ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div
                      className={`relative ${
                        !isBW ? 'ring-1 ring-[#FFD600]/45' : 'ring-1 ring-white/12'
                      }`}
                    >
                      <EditorialPhoto
                        photo={val.photo}
                        lang={lang}
                        grayscaleOverride={isBW}
                        onClick={() => openLightbox([val.photo], 0)}
                        className="aspect-[16/10] w-full"
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. EL CLUB EN XIFRES — High-Impact Yellow Section with Black Monumental Numbers */}
      <section className="bg-[#FFD600] text-black py-24 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <p className="font-mono text-xs font-semibold tracking-[0.25em] text-black/70 uppercase">
            {t(clubPage.statsTitle, lang)}
          </p>

          <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
            {clubPage.stats.map((stat, idx) => (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="border-t-2 border-black pt-6"
              >
                <span className="block font-display text-6xl sm:text-8xl lg:text-9xl font-extrabold leading-none tracking-tight text-black tabular-nums">
                  {stat.value}
                </span>
                <span className="mt-3 block font-mono text-xs sm:text-sm font-semibold tracking-wider text-black/85 uppercase">
                  {t(stat.label, lang)}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. GALERIA FOTOGRÀFICA — Pure Full-Bleed Asymmetric Photography + Lightbox */}
      <section className="bg-black text-white py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tight leading-[0.9]">
                {t(clubPage.galleryTitle, lang)}
              </h2>
            </div>

            {/* Interactive Category Filter Controls */}
            <div
              role="group"
              aria-label={lang === 'ca' ? 'Filtrar galeria' : 'Filtrar galería'}
              className="flex flex-wrap gap-1.5"
            >
              {GALLERY_CATEGORIES.map((cat) => {
                const active = galleryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setGalleryFilter(cat.id)}
                    aria-pressed={active}
                    className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#FFD600] text-black font-semibold'
                        : 'bg-[#141414] text-neutral-300 hover:bg-[#1E1E1E] hover:text-white'
                    }`}
                  >
                    {cat[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredGallery.length === 0 ? (
            <div className="mt-12 border border-white/12 p-12 text-center text-sm text-neutral-400">
              {lang === 'ca'
                ? 'Encara no hi ha fotografies en aquesta categoria.'
                : 'Todavía no hay fotografías en esta categoría.'}
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-12 auto-rows-[280px] sm:auto-rows-[300px]">
              {filteredGallery.map((photo, index) => {
                let spanClass = 'lg:col-span-4 lg:row-span-1';
                if (photo.aspect === 'landscape' || index === 0) {
                  spanClass = 'sm:col-span-2 lg:col-span-7 lg:row-span-2';
                } else if (photo.aspect === 'portrait') {
                  spanClass = 'lg:col-span-5 lg:row-span-2';
                } else if (index % 4 === 2) {
                  spanClass = 'lg:col-span-4 lg:row-span-1';
                }

                return (
                  <div key={photo.id} className={spanClass}>
                    <EditorialPhoto
                      photo={photo}
                      lang={lang}
                      onClick={() => openLightbox(filteredGallery, index)}
                      className="h-full w-full"
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 7. PATROCINADORS — Clean, Discreet, Minimalist */}
      <section className="bg-[#F7F7F5] text-black py-20 sm:py-24 border-t border-black/10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight">
                {t(clubPage.sponsorsTitle, lang)}
              </h2>
            </div>
            <p className="max-w-md text-sm text-neutral-600">
              {t(clubPage.sponsorsSubtitle, lang)}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {clubPage.sponsors.map((sponsor) => {
              const safeHref = sanitizeSafeUrl(sponsor.websiteUrl);
              const safeLogo = sanitizeSafeUrl(sponsor.logoUrl);

              const inner = (
                <div className="flex h-32 flex-col items-center justify-center border border-black/10 bg-white px-6 py-4 text-center transition-colors hover:border-black">
                  {safeLogo ? (
                    <img
                      src={safeLogo}
                      alt={sponsor.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="max-h-14 max-w-full object-contain grayscale transition-all hover:grayscale-0"
                    />
                  ) : (
                    <>
                      <span className="font-display text-xl font-bold uppercase tracking-wide text-black">
                        {sponsor.name}
                      </span>
                      <span className="mt-1 font-mono text-[11px] text-neutral-500">
                        {t(sponsor.tier, lang)}
                      </span>
                    </>
                  )}
                </div>
              );

              if (safeHref) {
                return (
                  <a
                    key={sponsor.id}
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={sponsor.name}
                  >
                    {inner}
                  </a>
                );
              }
              return <div key={sponsor.id}>{inner}</div>;
            })}
          </div>
        </div>
      </section>

      {/* 8. XARXES SOCIALS I CONTACTE — EL ROCK AND ROLL CONTINUA. */}
      <section className="relative overflow-hidden bg-black text-white py-24 sm:py-32">
        <div className="absolute inset-0 opacity-40">
          <EditorialPhoto
            photo={clubPage.socialPhoto}
            lang={lang}
            className="h-full w-full"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/55" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tight leading-[0.88] text-white">
              {t(clubPage.socialHeading, lang)}
            </h2>
            <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-neutral-300">
              {t(clubPage.socialSubtext, lang)}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={safeInstagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-[#FFD600] px-7 py-4 text-xs sm:text-sm font-bold tracking-widest uppercase text-black transition-colors hover:bg-white whitespace-nowrap"
              >
                <Instagram className="h-5 w-5" aria-hidden="true" />
                <span>{general.instagramHandle}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-3 border border-white/30 bg-black/60 px-7 py-4 text-xs sm:text-sm font-bold tracking-wider text-white transition-colors hover:border-[#FFD600] hover:text-[#FFD600] break-all sm:break-normal"
              >
                <Mail className="h-5 w-5 shrink-0 text-[#FFD600]" aria-hidden="true" />
                <span>{contactEmail}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
