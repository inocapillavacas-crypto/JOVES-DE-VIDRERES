import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { t } from '../shared/cmsLogic';

interface LegalPageProps {
  mode: 'legal' | 'privacy' | 'cookies';
}

export const LegalPage: React.FC<LegalPageProps> = ({ mode }) => {
  const { content, lang } = useSite();
  const title =
    mode === 'legal'
      ? t(content.legal.legalNoticeTitle, lang)
      : mode === 'privacy'
      ? t(content.legal.privacyTitle, lang)
      : t(content.legal.cookiesTitle, lang);
  const body =
    mode === 'legal'
      ? t(content.legal.legalNoticeBody, lang)
      : mode === 'privacy'
      ? t(content.legal.privacyBody, lang)
      : t(content.legal.cookiesBody, lang);

  return (
    <div className="bg-black text-white py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-[#FFD600] uppercase hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{lang === 'ca' ? 'Tornar al Club' : 'Volver al Club'}</span>
        </Link>

        <h1 className="mt-8 font-display text-5xl sm:text-7xl font-extrabold uppercase tracking-tight">
          {title}
        </h1>

        <div className="mt-10 border-t border-white/15 pt-8 space-y-6 text-base leading-relaxed text-neutral-300">
          {body.split('\n').filter(Boolean).map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <nav
          aria-label={lang === 'ca' ? 'Documents legals' : 'Documentos legales'}
          className="mt-12 flex flex-wrap items-center gap-5 border-t border-white/12 pt-6 text-xs font-mono uppercase tracking-wider"
        >
          <Link
            to="/avis-legal"
            className={mode === 'legal' ? 'text-[#FFD600]' : 'text-neutral-400 hover:text-white'}
          >
            {t(content.legal.legalNoticeTitle, lang)}
          </Link>
          <Link
            to="/privacitat"
            className={mode === 'privacy' ? 'text-[#FFD600]' : 'text-neutral-400 hover:text-white'}
          >
            {t(content.legal.privacyTitle, lang)}
          </Link>
          <Link
            to="/cookies"
            className={mode === 'cookies' ? 'text-[#FFD600]' : 'text-neutral-400 hover:text-white'}
          >
            {t(content.legal.cookiesTitle, lang)}
          </Link>
        </nav>

        <div className="mt-6 text-xs font-mono text-neutral-500">
          {content.general.clubName} · {content.general.venueName} ·{' '}
          <a
            href={`mailto:${content.general.contactEmail}`}
            className="text-neutral-300 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#FFD600] hover:decoration-[#FFD600]"
          >
            {content.general.contactEmail}
          </a>
        </div>
      </div>
    </div>
  );
};
