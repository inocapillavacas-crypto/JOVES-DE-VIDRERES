import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Bell,
  CreditCard,
  Instagram,
  Mail,
  Shirt,
  Sparkles,
  Tag,
  Utensils,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { sanitizeSafeUrl, t } from '../shared/cmsLogic';
import { OFFICIAL_EMAIL, OFFICIAL_INSTAGRAM_URL } from '../shared/defaultContent';
import type { MemberBenefitIcon } from '../shared/types';
import { EditorialPhoto } from '../components/EditorialPhoto';

const BENEFIT_ICONS: Record<MemberBenefitIcon, React.ComponentType<{ className?: string }>> = {
  scarf: Tag,
  shirt: Shirt,
  card: CreditCard,
  catering: Utensils,
  info: Bell,
  events: Sparkles,
};

export const SocisPage: React.FC = () => {
  const { content, lang, openLightbox } = useSite();
  const { socisPage, general } = content;

  const contactEmail = general.contactEmail || OFFICIAL_EMAIL;
  const safeInstagramUrl = sanitizeSafeUrl(general.instagramUrl) || OFFICIAL_INSTAGRAM_URL;
  const mailSubject =
    lang === 'ca'
      ? 'Sol·licitud de soci — Joves de Vidreres CFS'
      : 'Solicitud de socio — Joves de Vidreres CFS';
  const mailtoHref = `mailto:${contactEmail}?subject=${encodeURIComponent(mailSubject)}`;

  return (
    <div className="bg-black text-white">
      {/* 1. PORTADA SOCIS — MÉS QUE UN SOCI, PART DE LA FAMÍLIA. */}
      <section className="relative flex min-h-[76vh] w-full items-end overflow-hidden bg-black">
        <div className="absolute inset-0">
          <EditorialPhoto
            photo={socisPage.heroPhoto}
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
            <p className="font-mono text-xs tracking-[0.24em] text-[#FFD600] uppercase">
              {t(socisPage.heroEyebrow, lang)}
            </p>
            <h1 className="mt-3 font-display text-5xl sm:text-8xl lg:text-[9rem] font-extrabold uppercase tracking-tight leading-[0.86] text-white">
              <span className="block">{t(socisPage.heroTitleLine1, lang)}</span>
              <span className="block text-[#FFD600]">{t(socisPage.heroTitleLine2, lang)}</span>
            </h1>
          </motion.div>
        </div>
      </section>

      {/* 2. QUÈ SIGNIFICA SER SOCI? + QUOTA ANUAL (20 € / ANY) */}
      <section className="bg-white text-black py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7"
            >
              <h2 className="font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-tight leading-[0.9]">
                {t(socisPage.meaningTitle, lang)}
              </h2>
              <div className="mt-8 space-y-5 max-w-2xl text-base sm:text-lg leading-relaxed text-neutral-700">
                {socisPage.meaningParagraphs.map((paragraph, idx) => (
                  <p key={idx} className={idx === 0 ? 'font-medium text-black' : ''}>
                    {t(paragraph, lang)}
                  </p>
                ))}
              </div>
            </motion.div>

            {/* Monumental Quota Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="lg:col-span-5"
            >
              <div className="bg-black p-8 sm:p-10 text-white border-t-4 border-[#FFD600]">
                <p className="font-mono text-xs tracking-[0.24em] text-[#FFD600] uppercase">
                  {t(socisPage.priceEyebrow, lang)}
                </p>
                <div className="mt-5 flex items-baseline gap-3">
                  <span className="font-display text-7xl sm:text-8xl lg:text-9xl font-extrabold leading-none tracking-tight text-[#FFD600] tabular-nums">
                    {socisPage.priceValue}
                  </span>
                  <span className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white">
                    {t(socisPage.pricePeriod, lang)}
                  </span>
                </div>
                <p className="mt-6 border-t border-white/15 pt-5 text-sm leading-relaxed text-neutral-300">
                  {t(socisPage.priceNote, lang)}
                </p>
                <div className="mt-8">
                  <a
                    href={mailtoHref}
                    className="inline-flex w-full items-center justify-center gap-3 bg-[#FFD600] px-6 py-4 text-xs sm:text-sm font-bold tracking-widest uppercase text-black transition-colors hover:bg-white"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(socisPage.ctaButton, lang)}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. PRIVILEGIS DE SER SOCI — 6 Benefits Editorial Grid */}
      <section className="bg-[#0A0A0A] text-white py-24 sm:py-32 border-t border-white/10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-tight leading-[0.9] text-white">
                {t(socisPage.benefitsTitle, lang)}
              </h2>
            </div>
            <p className="max-w-md text-base sm:text-lg text-neutral-300">
              {t(socisPage.benefitsSubtitle, lang)}
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {socisPage.benefits.map((benefit, idx) => {
              const Icon = BENEFIT_ICONS[benefit.icon] || Sparkles;
              const hasPhoto = Boolean(sanitizeSafeUrl(benefit.photo.url));

              return (
                <motion.article
                  key={benefit.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  className="flex flex-col border border-white/10 bg-[#111111] transition-colors hover:border-[#FFD600]/60"
                >
                  {hasPhoto ? (
                    <div className="border-b border-white/10 bg-black">
                      <EditorialPhoto
                        photo={benefit.photo}
                        lang={lang}
                        onClick={() => openLightbox([benefit.photo], 0)}
                        className="aspect-[16/10] w-full"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between border-b border-white/10 px-6 py-6 bg-[#0D0D0D]">
                      <div className="flex h-12 w-12 items-center justify-center border border-[#FFD600]/35 bg-black text-[#FFD600]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-xs tracking-widest text-neutral-500 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    {hasPhoto && (
                      <div className="mb-3 flex items-center justify-between">
                        <Icon className="h-4 w-4 text-[#FFD600]" aria-hidden="true" />
                        <span className="font-mono text-xs tracking-widest text-neutral-500 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    )}
                    <h3 className="font-display text-3xl font-extrabold uppercase tracking-tight text-white">
                      {t(benefit.title, lang)}
                    </h3>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-neutral-400">
                      {t(benefit.description, lang)}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CRIDA A L'ACCIÓ FINAL — Yellow High-Impact Band */}
      <section className="bg-[#FFD600] text-black py-24 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl font-extrabold uppercase tracking-tight leading-[0.88] text-black">
              <span className="block">{t(socisPage.ctaLine1, lang)}</span>
              <span className="mt-2 block text-black/80">{t(socisPage.ctaLine2, lang)}</span>
            </h2>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-3 bg-black px-8 py-4 text-xs sm:text-sm font-bold tracking-widest uppercase text-[#FFD600] transition-colors hover:bg-neutral-900 hover:text-white whitespace-nowrap"
              >
                <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{t(socisPage.ctaButton, lang)}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href={safeInstagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 border-2 border-black px-7 py-4 text-xs sm:text-sm font-bold tracking-wider text-black transition-colors hover:bg-black hover:text-[#FFD600] whitespace-nowrap"
              >
                <Instagram className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{general.instagramHandle}</span>
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};
