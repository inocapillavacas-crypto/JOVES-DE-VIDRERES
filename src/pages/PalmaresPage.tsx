import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { useSite } from '../context/SiteContext';
import { sortMilestonesChronologically, t } from '../shared/cmsLogic';
import type { MilestoneType } from '../shared/types';
import { EditorialPhoto } from '../components/EditorialPhoto';

type FilterOption = 'all' | MilestoneType;

export const PalmaresPage: React.FC = () => {
  const { content, lang, openLightbox } = useSite();
  const { palmaresPage } = content;
  const [filter, setFilter] = useState<FilterOption>('all');

  const visibleMilestones = useMemo(() => {
    const ordered = sortMilestonesChronologically(palmaresPage.milestones);
    if (filter === 'all') return ordered;
    return ordered.filter((m) => m.type === filter);
  }, [palmaresPage.milestones, filter]);

  const typeLabels: Record<MilestoneType, { ca: string; es: string }> = {
    title: { ca: 'TÍTOL DE LLIGA', es: 'TÍTULO DE LIGA' },
    promotion: { ca: 'ASCENS', es: 'ASCENSO' },
    category: { ca: 'CATEGORIA ESPORTIVA', es: 'CATEGORÍA DEPORTIVA' },
  };

  return (
    <div className="bg-black text-white">
      {/* 1. MUSEUM PORTADA */}
      <section className="relative flex min-h-[72vh] w-full items-end overflow-hidden bg-black">
        <div className="absolute inset-0">
          <EditorialPhoto
            photo={palmaresPage.heroPhoto}
            lang={lang}
            priority
            className="h-full w-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/30"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-28 pb-16 sm:px-8 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="font-display text-6xl sm:text-8xl lg:text-[9rem] font-extrabold uppercase tracking-tight leading-[0.86] text-white">
              {t(palmaresPage.heroTitle, lang)}
            </h1>
            <p className="mt-5 font-display text-2xl sm:text-4xl font-bold uppercase tracking-wide text-[#FFD600]">
              {t(palmaresPage.heroSubtitle, lang)}
            </p>
          </motion.div>
        </div>
      </section>

      {/* 2. GRANDES CIFRAS — Stark Black Background with Monumental Yellow Numbers */}
      <section className="border-y border-white/12 bg-black py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-3">
            {palmaresPage.stats.map((stat, idx) => (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="border-t border-[#FFD600]/40 pt-6"
              >
                <span className="block font-display text-7xl sm:text-9xl lg:text-[9.5rem] font-extrabold leading-[0.85] tracking-tighter text-[#FFD600] tabular-nums">
                  {stat.value}
                </span>
                <span className="mt-4 block font-mono text-xs sm:text-sm tracking-[0.22em] text-white uppercase">
                  {t(stat.label, lang)}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. INTRODUCCIÓ — Crisp White Museum Monograph Band */}
      <section className="bg-white text-black py-24 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs tracking-[0.25em] text-neutral-500 uppercase">
                {lang === 'ca' ? 'EL NOSTRE MILLOR TRIOMF' : 'NUESTRO MAYOR TRIUNFO'}
              </p>
              <h2 className="mt-3 font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.92]">
                {t(palmaresPage.introTitle, lang)}
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-lg sm:text-xl leading-relaxed text-neutral-700">
                {t(palmaresPage.introText, lang)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MOMENTS DESTACATS — Trophy Room Exhibitions */}
      <section className="bg-[#0A0A0A] text-white py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-4xl sm:text-7xl font-extrabold uppercase tracking-tight leading-[0.9]">
                {t(palmaresPage.milestonesTitle, lang)}
              </h2>
            </div>

            {/* Filter by Milestone Classification */}
            <div
              role="group"
              aria-label={lang === 'ca' ? 'Filtrar palmarès' : 'Filtrar palmarés'}
              className="flex flex-wrap gap-1.5"
            >
              {(
                [
                  { id: 'all', ca: 'Tots', es: 'Todos' },
                  { id: 'title', ca: 'Títols', es: 'Títulos' },
                  { id: 'promotion', ca: 'Ascensos', es: 'Ascensos' },
                  { id: 'category', ca: 'Categories', es: 'Categorías' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  aria-pressed={filter === opt.id}
                  className={`px-4 py-2 text-xs font-mono uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                    filter === opt.id
                      ? 'bg-[#FFD600] text-black font-semibold'
                      : 'bg-[#161616] text-neutral-300 hover:text-white'
                  }`}
                >
                  {opt[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Milestones Exhibition Rows */}
          <div className="mt-14 space-y-20">
            {visibleMilestones.map((ms) => {
              const allPhotos = [ms.mainPhoto, ...ms.gallery];
              const isTitle = ms.type === 'title';
              const isPromotion = ms.type === 'promotion';

              return (
                <motion.article
                  key={ms.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.6 }}
                  className={`grid grid-cols-1 gap-10 border-t pt-12 lg:grid-cols-12 ${
                    isTitle
                      ? 'border-[#FFD600]'
                      : isPromotion
                      ? 'border-white/40'
                      : 'border-white/15'
                  }`}
                >
                  {/* Left Meta & Narrative */}
                  <div className="lg:col-span-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 text-xs font-mono tracking-widest uppercase">
                        <span className={isTitle ? 'text-[#FFD600]' : 'text-neutral-300'}>
                          {typeLabels[ms.type][lang]}
                        </span>
                        <span aria-hidden="true" className="text-neutral-600">
                          ·
                        </span>
                        <span className="text-neutral-400 tabular-nums">{ms.season}</span>
                      </div>

                      <p
                        className={`mt-4 font-display text-6xl sm:text-7xl font-extrabold leading-none tabular-nums ${
                          isTitle ? 'text-[#FFD600]' : 'text-white'
                        }`}
                      >
                        {ms.season}
                      </p>

                      <h3 className="mt-4 font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight leading-[0.95] text-white">
                        {t(ms.title, lang)}
                      </h3>

                      <p className="mt-6 text-base leading-relaxed text-neutral-300">
                        {t(ms.description, lang)}
                      </p>
                    </div>

                    {/* Additional Photos Strip */}
                    {ms.gallery.length > 0 && (
                      <div className="mt-10">
                        <p className="mb-3 font-mono text-[11px] tracking-widest text-neutral-500 uppercase">
                          {lang === 'ca'
                            ? `GALERIA ADDICIONAL (${ms.gallery.length})`
                            : `GALERÍA ADICIONAL (${ms.gallery.length})`}
                        </p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {ms.gallery.map((gPhoto, gIdx) => (
                            <EditorialPhoto
                              key={gPhoto.id}
                              photo={gPhoto}
                              lang={lang}
                              showProvisionalTag={false}
                              onClick={() => openLightbox(allPhotos, gIdx + 1)}
                              className="aspect-[4/3] w-full"
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Large Format Photograph */}
                  <div className="lg:col-span-7">
                    <EditorialPhoto
                      photo={ms.mainPhoto}
                      lang={lang}
                      onClick={() => openLightbox(allPhotos, 0)}
                      className="aspect-[16/10] w-full"
                    />
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
