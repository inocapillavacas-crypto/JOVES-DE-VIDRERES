import React from 'react';
import { ExternalLink, Navigation } from 'lucide-react';
import { buildDirectionsUrl, buildMapEmbedUrl } from '../shared/cmsLogic';
import type { Language } from '../shared/types';

interface PavelloMapProps {
  venueName: string;
  venueQuery: string;
  lang: Language;
}

export const PavelloMap: React.FC<PavelloMapProps> = ({ venueName, venueQuery, lang }) => {
  const directionsUrl = buildDirectionsUrl(venueQuery);
  const embedUrl = buildMapEmbedUrl(venueQuery, lang);

  return (
    <div className="border border-white/15 bg-[#0D0D0D]">
      <div className="h-[380px] sm:h-[440px] w-full bg-[#101010]">
        <iframe
          title={
            lang === 'ca'
              ? `Mapa d’ubicació de ${venueName}`
              : `Mapa de ubicación de ${venueName}`
          }
          src={embedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-full w-full border-0"
        />
      </div>

      {/* Venue info & Get Directions bar */}
      <div className="flex flex-col items-start justify-between gap-4 border-t border-white/12 p-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs tracking-widest text-[#FFD600] uppercase">
            GOOGLE MAPS · CASA NOSTRA
          </p>
          <p className="mt-1 font-display text-2xl font-bold uppercase text-white">
            {venueName}
          </p>
          {venueQuery && (
            <p className="mt-1 text-sm text-neutral-400">{venueQuery}</p>
          )}
        </div>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 bg-[#FFD600] px-6 py-3.5 text-xs font-bold tracking-widest uppercase text-black transition-colors hover:bg-white whitespace-nowrap shrink-0"
        >
          <Navigation className="h-4 w-4" aria-hidden="true" />
          <span>{lang === 'ca' ? 'OBTENIR INDICACIONS' : 'OBTENER INDICACIONES'}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};
