import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useSite } from '../context/SiteContext';
import { t } from '../shared/cmsLogic';
import { EditorialPhoto } from '../components/EditorialPhoto';

export const HistoriaPage: React.FC = () => {
  const { content, lang, openLightbox } = useSite();
  const { historiaPage, general } = content;
  const [activeEraId, setActiveEraId] = useState<string>('all');

  const filteredEras =
    activeEraId === 'all'
      ? historiaPage.eras
      : historiaPage.eras.filter((e) => e.id === activeEraId);

  return (
    <div className="bg-black text-white">
      {/* 1. PORTADA HISTÒRIA — Split Archival & Present + Monumental 2004 */}
      <section className="relative overflow-hidden bg-black pt-14 pb-20 sm:pt-20 sm:pb-28 border-b border-white/12">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-7"
            >
              <h1 className="font-display text-6xl sm:text-8xl lg:text-[9rem] font-extrabold uppercase tracking-tight leading-[0.86] text-white">
                {t(historiaPage.heroTitle, lang)}
              </h1>
              <p className="mt-5 font-display text-2xl sm:text-4xl font-bold uppercase tracking-wide text-[#FFD600]">
                {t(historiaPage.heroSubtitle, lang)}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="lg:col-span-5 lg:text-right"
            >
              <span className="font-display text-7xl sm:text-9xl lg:text-[10rem] font-extrabold leading-none tracking-tighter text-[#FFD600] tabular-nums">
                {general.foundedYear}
              </span>
            </motion.div>
          </div>

          {/* Dual Archival + Present Composition */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="md:col-span-5">
              <EditorialPhoto
                photo={historiaPage.heroArchivePhoto}
                lang={lang}
                priority
                onClick={() =>
                  openLightbox([historiaPage.heroArchivePhoto, historiaPage.heroCurrentPhoto], 0)
                }
                className="aspect-[4/3] w-full"
              />
              <p className="mt-2.5 text-xs font-mono text-neutral-400">
                {t(historiaPage.heroArchivePhoto.caption, lang)}
              </p>
            </div>
            <div className="md:col-span-7 md:mt-12">
              <EditorialPhoto
                photo={historiaPage.heroCurrentPhoto}
                lang={lang}
                priority
                onClick={() =>
                  openLightbox([historiaPage.heroArchivePhoto, historiaPage.heroCurrentPhoto], 1)
                }
                className="aspect-[16/10] w-full"
              />
              <p className="mt-2.5 text-xs font-mono text-neutral-400">
                {t(historiaPage.heroCurrentPhoto.caption, lang)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ELS NOSTRES ORÍGENS — Yellow Manifesto Opening */}
      <section className="bg-[#FFD600] text-black py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.92]">
                {t(historiaPage.originsHeading, lang)}
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="text-xl sm:text-2xl font-medium leading-relaxed text-black/90">
                {t(historiaPage.originsText, lang)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE TIMELINE + INTERLEAVED QUOTES */}
      <section className="bg-[#0A0A0A] text-white py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-tight leading-[0.9]">
                {t(historiaPage.timelineTitle, lang)}
              </h2>
            </div>

            {/* Interactive Era Selector */}
            <div
              role="group"
              aria-label={lang === 'ca' ? 'Etapes històriques' : 'Etapas históricas'}
              className="flex flex-wrap gap-1.5"
            >
              <button
                type="button"
                onClick={() => setActiveEraId('all')}
                aria-pressed={activeEraId === 'all'}
                className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  activeEraId === 'all'
                    ? 'bg-[#FFD600] text-black font-semibold'
                    : 'bg-[#151515] text-neutral-300 hover:text-white'
                }`}
              >
                {lang === 'ca' ? 'Totes les etapes' : 'Todas las etapas'}
              </button>
              {historiaPage.eras.map((era) => (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setActiveEraId(era.id)}
                  aria-pressed={activeEraId === era.id}
                  className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                    activeEraId === era.id
                      ? 'bg-[#FFD600] text-black font-semibold'
                      : 'bg-[#151515] text-neutral-300 hover:text-white'
                  }`}
                >
                  {era.index}. {t(era.title, lang)}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline Stages */}
          <div className="mt-16 space-y-24">
            {filteredEras.map((era, eraIdx) => {
              const eraEntries = historiaPage.entries.filter((entry) => entry.eraId === era.id);
              const quoteAfter =
                activeEraId === 'all' && eraIdx < historiaPage.quotes.length
                  ? historiaPage.quotes[eraIdx]
                  : null;

              return (
                <React.Fragment key={era.id}>
                  <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                    {/* Sticky Era Title Column */}
                    <div className="lg:col-span-4">
                      <div className="lg:sticky lg:top-28">
                        <span className="font-mono text-sm text-[#FFD600] tabular-nums">
                          {era.index} / {String(historiaPage.eras.length).padStart(2, '0')}
                        </span>
                        <h3 className="mt-2 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight leading-[0.94] text-white">
                          {t(era.title, lang)}
                        </h3>
                        <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
                          {t(era.subtitle, lang)}
                        </p>
                      </div>
                    </div>

                    {/* Era Entries Column */}
                    <div className="lg:col-span-8 space-y-12">
                      {eraEntries.length === 0 ? (
                        <div className="border border-white/12 p-8 text-sm text-neutral-400">
                          {lang === 'ca'
                            ? 'Etapa preparada per afegir nous esdeveniments històrics i fotografies des del panell d’administració.'
                            : 'Etapa preparada para añadir nuevos acontecimientos históricos y fotografías desde el panel de administración.'}
                        </div>
                      ) : (
                        eraEntries.map((entry) => (
                          <motion.article
                            key={entry.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-60px' }}
                            transition={{ duration: 0.5 }}
                            className="border-t border-white/15 pt-8"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono text-sm font-semibold tracking-widest text-[#FFD600] tabular-nums uppercase">
                                {entry.yearLabel}
                              </span>
                            </div>

                            <h4 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
                              {t(entry.title, lang)}
                            </h4>
                            <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-300">
                              {t(entry.description, lang)}
                            </p>

                            <div className="mt-6">
                              <EditorialPhoto
                                photo={entry.photo}
                                lang={lang}
                                onClick={() => openLightbox([entry.photo], 0)}
                                className="aspect-[16/9] w-full"
                              />
                            </div>
                          </motion.article>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Full-Width Interleaved Highlighted Quote */}
                  {quoteAfter && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, margin: '-60px' }}
                      transition={{ duration: 0.6 }}
                      className={`py-14 px-6 sm:px-12 text-center ${
                        eraIdx % 2 === 0
                          ? 'bg-white text-black'
                          : 'bg-[#FFD600] text-black'
                      }`}
                    >
                      <p className="mx-auto max-w-5xl font-display text-3xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.92]">
                        {t(quoteAfter, lang)}
                      </p>
                    </motion.div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
