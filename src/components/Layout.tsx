import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Eye, Instagram, Mail, Menu, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { sanitizeSafeUrl, t } from '../shared/cmsLogic';
import { OFFICIAL_EMAIL, OFFICIAL_INSTAGRAM_URL } from '../shared/defaultContent';
import { ClubCrest } from './ClubCrest';
import { LightboxModal } from './LightboxModal';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { lang, setLang, content, isPreviewMode, stopPreview } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile menu and scroll to top on route change
  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { to: '/', label: t(content.nav.club, lang), end: true },
    { to: '/palmares', label: t(content.nav.palmares, lang), end: false },
    { to: '/historia', label: t(content.nav.historia, lang), end: false },
    { to: '/vidreres', label: t(content.nav.vidreres, lang), end: false },
    { to: '/socis', label: t(content.nav.socis, lang), end: false },
  ];

  const safeInstagramUrl =
    sanitizeSafeUrl(content.general.instagramUrl) || OFFICIAL_INSTAGRAM_URL;
  const contactEmail = content.general.contactEmail || OFFICIAL_EMAIL;

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-black text-white">
      {/* Admin Draft Preview Banner */}
      {isPreviewMode && (
        <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-3 bg-[#FFD600] px-4 py-2 text-xs font-semibold text-black">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {lang === 'ca'
                ? 'MODE PREVISUALITZACIÓ — Estàs veient els canvis en esborrany abans de publicar.'
                : 'MODO PREVISUALIZACIÓN — Estás viendo los cambios en borrador antes de publicar.'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="bg-black px-3 py-1 text-xs font-semibold text-[#FFD600] transition-colors hover:bg-neutral-800 whitespace-nowrap"
            >
              {lang === 'ca' ? 'Tornar al panell' : 'Volver al panel'}
            </button>
            <button
              type="button"
              onClick={stopPreview}
              className="underline hover:no-underline whitespace-nowrap"
            >
              {lang === 'ca' ? 'Sortir' : 'Salir'}
            </button>
          </div>
        </div>
      )}

      {/* Sticky 3-Zone Top Bar */}
      <header
        className={`sticky ${
          isPreviewMode ? 'top-[36px]' : 'top-0'
        } z-40 w-full transition-colors duration-200 ${
          scrolled || mobileOpen
            ? 'bg-black/95 border-b border-white/12 backdrop-blur-md'
            : 'bg-black/80 border-b border-white/8 backdrop-blur-xs'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 sm:gap-6 lg:gap-8 px-3.5 sm:px-8 lg:px-12">
          {/* Zone 1: Club Crest & Official Name */}
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2 sm:gap-3 focus-visible:outline-2 focus-visible:outline-[#FFD600] focus-visible:outline-offset-4"
            aria-label={content.general.clubName}
          >
            <span className="shrink-0">
              <ClubCrest crestUrl={content.general.crestUrl} size={36} />
            </span>
            <span className="truncate font-display text-[17px] sm:text-xl lg:text-2xl font-extrabold tracking-wide text-white uppercase">
              {content.general.clubName}
            </span>
          </Link>

          {/* Zone 2: Exactly 5 Public Pages */}
          <nav
            aria-label={lang === 'ca' ? 'Navegació principal' : 'Navegación principal'}
            className="hidden md:flex items-center gap-5 lg:gap-7 shrink-0"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 font-display text-lg font-bold tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-[#FFD600]' : 'text-neutral-200 hover:text-[#FFD600]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute right-0 -bottom-1 left-0 h-[2px] bg-[#FFD600]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Language Switcher CAT | ES + Instagram Icon */}
          <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
            <div
              role="group"
              aria-label={lang === 'ca' ? 'Selector d’idioma' : 'Selector de idioma'}
              className="flex items-center gap-0.5 sm:gap-1.5 text-[11px] sm:text-xs font-mono tracking-wider"
            >
              <button
                type="button"
                onClick={() => setLang('ca')}
                aria-pressed={lang === 'ca'}
                className={`px-1 sm:px-1.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'ca'
                    ? 'font-semibold text-[#FFD600]'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                CAT
              </button>
              <span aria-hidden="true" className="text-neutral-600">
                |
              </span>
              <button
                type="button"
                onClick={() => setLang('es')}
                aria-pressed={lang === 'es'}
                className={`px-1 sm:px-1.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
                  lang === 'es'
                    ? 'font-semibold text-[#FFD600]'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                ES
              </button>
            </div>

            <a
              href={safeInstagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram oficial de Joves de Vidreres CFS"
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-white transition-colors hover:text-[#FFD600] focus-visible:outline-2 focus-visible:outline-[#FFD600]"
            >
              <Instagram className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
            </a>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={
                mobileOpen
                  ? lang === 'ca'
                    ? 'Tancar menú'
                    : 'Cerrar menú'
                  : lang === 'ca'
                  ? 'Obrir menú'
                  : 'Abrir menú'
              }
              className="flex h-9 w-9 items-center justify-center text-white md:hidden hover:text-[#FFD600]"
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Minimalist Mobile Dropdown Navigation */}
        {mobileOpen && (
          <nav
            aria-label={lang === 'ca' ? 'Navegació mòbil' : 'Navegación móvil'}
            className="border-t border-white/12 bg-black px-6 py-8 md:hidden"
          >
            <ul className="flex flex-col gap-5">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `block font-display text-4xl font-extrabold tracking-wide uppercase transition-colors ${
                        isActive ? 'text-[#FFD600]' : 'text-white hover:text-[#FFD600]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-8 border-t border-white/12 pt-5 font-display text-lg font-bold tracking-wide text-[#FFD600]">
              {content.general.mottoLine1} {content.general.mottoLine2}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Minimalist Black Footer (Section 9) */}
      <footer className="border-t border-white/12 bg-black text-white">
        <div className="mx-auto max-w-[1440px] px-5 pt-16 pb-12 sm:px-8 lg:px-12">
          {/* Top Values Strip */}
          <div className="border-b border-white/12 pb-10 text-center">
            <p className="font-mono text-xs sm:text-sm tracking-[0.28em] text-[#FFD600] uppercase">
              {lang === 'ca'
                ? 'AMISTAT · ROCK AND ROLL · PASSIÓ · VIDRERES'
                : 'AMISTAD · ROCK AND ROLL · PASIÓN · VIDRERES'}
            </p>
          </div>

          {/* Middle Columns */}
          <div className="grid grid-cols-1 gap-12 py-14 md:grid-cols-12">
            {/* Identity */}
            <div className="md:col-span-5">
              <div className="flex items-center gap-4">
                <ClubCrest crestUrl={content.general.crestUrl} size={52} />
                <div>
                  <p className="font-display text-2xl font-extrabold uppercase tracking-wide text-white">
                    {content.general.clubName}
                  </p>
                  <p className="font-mono text-xs tracking-widest text-neutral-400 tabular-nums">
                    {lang === 'ca' ? 'DES DEL' : 'DESDE'} {content.general.foundedYear}
                  </p>
                </div>
              </div>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-neutral-400">
                {lang === 'ca'
                  ? 'Més que un equip de futbol sala. Una colla d’amics defensant els colors groc i negre de Vidreres des del 2004.'
                  : 'Más que un equipo de fútbol sala. Un grupo de amigos defendiendo los colores amarillo y negro de Vidreres desde 2004.'}
              </p>
            </div>

            {/* 5 Public Pages */}
            <div className="md:col-span-3">
              <p className="font-mono text-xs tracking-widest text-neutral-500 uppercase">
                {lang === 'ca' ? 'NAVEGACIÓ' : 'NAVEGACIÓN'}
              </p>
              <ul className="mt-4 flex flex-col gap-3">
                {navItems.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="font-display text-xl font-bold tracking-wider uppercase text-neutral-200 transition-colors hover:text-[#FFD600]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact & Venue */}
            <div className="md:col-span-4">
              <p className="font-mono text-xs tracking-widest text-neutral-500 uppercase">
                {lang === 'ca' ? 'CONTACTE I PAVELLÓ' : 'CONTACTO Y PABELLÓN'}
              </p>
              <div className="mt-4 flex flex-col gap-3.5 text-sm text-neutral-300">
                <p className="font-semibold text-white">{content.general.venueName}</p>
                <p className="text-neutral-400">{t(content.general.venueAddress, lang)}</p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="inline-flex items-center gap-2 text-neutral-200 underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#FFD600] hover:decoration-[#FFD600] break-all sm:break-normal"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#FFD600]" aria-hidden="true" />
                  <span>{contactEmail}</span>
                </a>
                <a
                  href={safeInstagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#FFD600] hover:underline"
                >
                  <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{content.general.instagramHandle}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Closing Official Motto (Always Catalan) */}
          <div className="border-t border-white/12 pt-12 pb-10 text-center">
            <p className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-white">
              {content.general.mottoLine1}
            </p>
            <p className="mt-1 font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-[#FFD600]">
              {content.general.mottoLine2}
            </p>
          </div>

          {/* Legal & Copyright Bottom Row */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-neutral-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {content.general.clubName}.{' '}
              {lang === 'ca' ? 'Tots els drets reservats.' : 'Todos los derechos reservados.'}
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/avis-legal" className="transition-colors hover:text-white">
                {t(content.legal.legalNoticeTitle, lang)}
              </Link>
              <Link to="/privacitat" className="transition-colors hover:text-white">
                {t(content.legal.privacyTitle, lang)}
              </Link>
              <Link to="/cookies" className="transition-colors hover:text-white">
                {t(content.legal.cookiesTitle, lang)}
              </Link>
              <Link
                to="/admin"
                className="text-neutral-600 transition-colors hover:text-[#FFD600]"
              >
                {lang === 'ca' ? 'Administració' : 'Administración'}
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <LightboxModal />
    </div>
  );
};
