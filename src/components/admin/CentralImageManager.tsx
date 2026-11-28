import React, { useMemo, useState } from 'react';
import {
  Camera,
  Crop,
  FolderOpen,
  Image as ImageIcon,
  Images,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { MediaAsset, PhotoSlot, SiteContent } from '../../shared/types';
import {
  clearImageSlotInContent,
  collectAllImageSlots,
  type ImageSectionGroup,
  type ImageSlotDescriptor,
  updateImageSlotInContent,
} from '../../shared/imageRegistry';
import { OFFICIAL_CREST_URL } from '../../shared/defaultContent';
import { ClubCrest } from '../ClubCrest';
import { MediaLibraryView } from './MediaLibraryView';
import { PhotoEditorModal, type PhotoEditorSaveResult } from './PhotoEditorModal';

interface CentralImageManagerProps {
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
  onPersistContent: (
    next: SiteContent,
    publishImmediately: boolean,
    noticeText?: string
  ) => Promise<void>;
  mediaItems: MediaAsset[];
  onRefreshMedia: () => Promise<void>;
  onOpenLibrary: (onPick: (asset: MediaAsset) => void) => void;
}

const SECTION_FILTERS: Array<{ id: 'all' | ImageSectionGroup; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'club', label: 'Portada y Club' },
  { id: 'equip', label: 'Plantilla y Cuerpo Técnico' },
  { id: 'palmares', label: 'Palmarés' },
  { id: 'historia', label: 'Historia' },
  { id: 'vidreres', label: 'Vidreres' },
  { id: 'socis', label: 'Socis' },
  { id: 'general', label: 'Escudo' },
  { id: 'patrocinadors', label: 'Patrocinadores' },
];

type ModalTarget =
  | { kind: 'slot'; slot: ImageSlotDescriptor; startWithCurrent: boolean }
  | { kind: 'addGallery'; target: 'club' | 'vidreres' }
  | null;

export const CentralImageManager: React.FC<CentralImageManagerProps> = ({
  draft,
  onPersistContent,
  mediaItems,
  onRefreshMedia,
  onOpenLibrary,
}) => {
  const [subView, setSubView] = useState<'slots' | 'library'>('slots');
  const [sectionFilter, setSectionFilter] = useState<'all' | ImageSectionGroup>('all');
  const [search, setSearch] = useState('');
  const [modalTarget, setModalTarget] = useState<ModalTarget>(null);

  const allSlots = useMemo(() => collectAllImageSlots(draft), [draft]);

  const filteredSlots = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allSlots.filter((slot) => {
      const secMatch = sectionFilter === 'all' || slot.section === sectionFilter;
      const textMatch = !q || slot.title.toLowerCase().includes(q) || slot.section.includes(q);
      return secMatch && textMatch;
    });
  }, [allSlots, sectionFilter, search]);

  const countBySection = useMemo(() => {
    const counts: Record<string, number> = { all: allSlots.length };
    for (const slot of allSlots) {
      counts[slot.section] = (counts[slot.section] || 0) + 1;
    }
    return counts;
  }, [allSlots]);

  const handleModalSave = async (result: PhotoEditorSaveResult) => {
    if (!modalTarget) return;
    await onRefreshMedia();

    if (modalTarget.kind === 'slot') {
      const next = updateImageSlotInContent(draft, modalTarget.slot.key, {
        url: result.url,
        focalX: result.focalX,
        focalY: result.focalY,
        zoom: result.zoom,
        grayscale: result.grayscale,
        isProvisional: false,
      });
      await onPersistContent(
        next,
        result.publishImmediately,
        result.publishImmediately
          ? `Fotografía guardada y publicada permanentemente (${modalTarget.slot.title}).`
          : `Fotografía guardada en borrador (${modalTarget.slot.title}).`
      );
      return;
    }

    // Add new cropped photograph directly to Club or Vidreres gallery
    const target = modalTarget.target;
    const newSlot: PhotoSlot = {
      id: `${target}-gal-${Date.now()}`,
      url: result.url,
      focalX: result.focalX,
      focalY: result.focalY,
      zoom: result.zoom,
      grayscale: result.grayscale,
      caption: { ca: '', es: '' },
      slotLabel: {
        ca: target === 'club' ? 'GALERIA CLUB' : 'GALERIA VIDRERES',
        es: target === 'club' ? 'GALERÍA CLUB' : 'GALERÍA VIDRERES',
      },
      isProvisional: false,
      aspect: result.aspect || 'landscape',
      category: target === 'club' ? 'partits' : undefined,
    };

    const next: SiteContent =
      target === 'club'
        ? {
            ...draft,
            clubPage: {
              ...draft.clubPage,
              gallery: [...draft.clubPage.gallery, newSlot],
            },
          }
        : {
            ...draft,
            vidreresPage: {
              ...draft.vidreresPage,
              gallery: [...draft.vidreresPage.gallery, newSlot],
            },
          };

    await onPersistContent(
      next,
      result.publishImmediately,
      result.publishImmediately
        ? 'Nueva fotografía añadida y publicada permanentemente en la galería.'
        : 'Nueva fotografía añadida al borrador de la galería.'
    );
  };

  return (
    <div className="space-y-6">
      {/* Header + Subview Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/12 pb-5">
        <div>
          <h2 className="font-display text-4xl font-extrabold uppercase text-white">
            Gestor de Fotografías
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Sube imágenes JPG, JPEG, PNG o WEBP desde ordenador o móvil, ajusta el encuadre y recorte con vista previa y guarda los cambios de forma permanente.
          </p>
        </div>

        <div className="inline-flex border border-white/15 bg-black p-1">
          <button
            type="button"
            onClick={() => setSubView('slots')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              subView === 'slots'
                ? 'bg-[#FFD600] text-black'
                : 'text-neutral-300 hover:text-white'
            }`}
          >
            <Images className="h-3.5 w-3.5" />
            <span>Espacios de la web ({allSlots.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubView('library')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
              subView === 'library'
                ? 'bg-[#FFD600] text-black'
                : 'text-neutral-300 hover:text-white'
            }`}
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Biblioteca ({mediaItems.length})</span>
          </button>
        </div>
      </div>

      {subView === 'library' ? (
        <MediaLibraryView items={mediaItems} onRefresh={onRefreshMedia} />
      ) : (
        <>
          {/* Quick Add Photograph Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#FFD600]/30 bg-[#111111] p-4">
            <p className="text-xs text-neutral-300">
              Todas las fotografías se guardan permanentemente en el servidor y se adaptan automáticamente a ordenador, tablet y móvil.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setModalTarget({ kind: 'addGallery', target: 'club' })}
                className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Añadir fotografía · Galería Club</span>
              </button>
              <button
                type="button"
                onClick={() => setModalTarget({ kind: 'addGallery', target: 'vidreres' })}
                className="inline-flex items-center gap-1.5 border border-[#FFD600]/60 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FFD600] transition-colors hover:bg-[#FFD600] hover:text-black"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Añadir fotografía · Galería Vidreres</span>
              </button>
            </div>
          </div>

          {/* Section Filter Tabs & Search */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {SECTION_FILTERS.map((sec) => {
                const active = sectionFilter === sec.id;
                const count = countBySection[sec.id] || 0;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setSectionFilter(sec.id)}
                    className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#FFD600] bg-[#FFD600] text-black'
                        : 'border-white/15 bg-black text-neutral-300 hover:border-white/35 hover:text-white'
                    }`}
                  >
                    {sec.label}{' '}
                    <span className="ml-1 font-mono text-[10px] opacity-75">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-neutral-500" />
              <input
                type="text"
                placeholder="Buscar espacio o sección..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-white/15 bg-black py-2 pr-3 pl-9 text-xs text-white focus:border-[#FFD600] focus:outline-none"
              />
            </div>
          </div>

          {/* Visual Image Slot Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredSlots.map((slot) => {
              const isCrest = slot.key === 'general.crest';
              const isLogo = slot.aspectHint === 'logo';
              const hasImage = Boolean(slot.url);

              return (
                <div
                  key={slot.key}
                  data-slot-key={slot.key}
                  className="flex flex-col border border-white/12 bg-[#111111] overflow-hidden"
                >
                  {/* Visual Preview */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                    {isCrest ? (
                      <div className="flex h-full w-full items-center justify-center bg-[#090909] p-4">
                        <ClubCrest crestUrl={slot.url} size={92} />
                      </div>
                    ) : hasImage ? (
                      <img
                        src={slot.url}
                        alt={slot.title}
                        loading="lazy"
                        style={
                          isLogo
                            ? undefined
                            : { objectPosition: `${slot.focalX}% ${slot.focalY}%` }
                        }
                        className={`h-full w-full ${
                          isLogo ? 'object-contain p-5 bg-[#090909]' : 'object-cover'
                        } ${slot.grayscale ? 'grayscale' : ''}`}
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#0A0A0A] text-neutral-600">
                        <Camera className="h-7 w-7" />
                        <span className="font-mono text-[10px] uppercase tracking-wider">
                          Sin fotografía
                        </span>
                      </div>
                    )}

                    {/* Section badge */}
                    <span className="pointer-events-none absolute top-2 left-2 bg-black/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#FFD600]">
                      {slot.section}
                    </span>
                  </div>

                  {/* Metadata & Functional Action Buttons */}
                  <div className="flex flex-1 flex-col justify-between p-3.5 space-y-3">
                    <p className="text-xs font-semibold text-white leading-snug">{slot.title}</p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setModalTarget({ kind: 'slot', slot, startWithCurrent: false })
                        }
                        className="inline-flex items-center gap-1.5 bg-[#FFD600] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black transition-colors hover:bg-white"
                      >
                        <Upload className="h-3 w-3" />
                        <span>{hasImage ? 'Cambiar fotografía' : 'Añadir fotografía'}</span>
                      </button>

                      {hasImage && !isLogo && (
                        <button
                          type="button"
                          onClick={() =>
                            setModalTarget({ kind: 'slot', slot, startWithCurrent: true })
                          }
                          title="Ajustar encuadre, zoom y recorte"
                          className="inline-flex items-center gap-1 border border-white/20 px-2.5 py-1.5 text-[11px] text-neutral-200 transition-colors hover:border-[#FFD600] hover:text-[#FFD600]"
                        >
                          <Crop className="h-3 w-3" />
                          <span>Recortar</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          onOpenLibrary((asset) => {
                            const next = updateImageSlotInContent(draft, slot.key, {
                              url: asset.url,
                              isProvisional: false,
                            });
                            void onPersistContent(
                              next,
                              true,
                              `Fotografía asignada y publicada (${slot.title}).`
                            );
                          })
                        }
                        title="Elegir de la biblioteca"
                        className="inline-flex items-center gap-1 border border-white/15 px-2 py-1.5 text-[11px] text-neutral-400 transition-colors hover:border-white/40 hover:text-white"
                      >
                        <ImageIcon className="h-3 w-3" />
                      </button>

                      {isCrest ? (
                        slot.url !== OFFICIAL_CREST_URL && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = updateImageSlotInContent(draft, 'general.crest', {
                                url: OFFICIAL_CREST_URL,
                              });
                              void onPersistContent(
                                next,
                                true,
                                'Escudo oficial restaurado y publicado.'
                              );
                            }}
                            title="Restaurar escudo oficial"
                            className="ml-auto inline-flex items-center gap-1 border border-white/20 px-2 py-1.5 text-[11px] text-neutral-300 hover:border-[#FFD600] hover:text-[#FFD600]"
                          >
                            <RotateCcw className="h-3 w-3" />
                          </button>
                        )
                      ) : (
                        (hasImage || slot.removableFromList) && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = clearImageSlotInContent(
                                draft,
                                slot.key,
                                Boolean(slot.removableFromList)
                              );
                              void onPersistContent(
                                next,
                                true,
                                slot.removableFromList
                                  ? 'Fotografía eliminada de la galería.'
                                  : `Fotografía retirada de ${slot.title}.`
                              );
                            }}
                            aria-label={`Eliminar fotografía de ${slot.title}`}
                            title={
                              slot.removableFromList
                                ? 'Eliminar fotografía de la galería'
                                : 'Quitar fotografía de este espacio'
                            }
                            className="ml-auto border border-red-500/40 p-1.5 text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Interactive Crop, Framing, Preview & Permanent Save Modal */}
      <PhotoEditorModal
        open={Boolean(modalTarget)}
        title={
          modalTarget?.kind === 'slot'
            ? modalTarget.slot.title
            : modalTarget?.kind === 'addGallery'
            ? modalTarget.target === 'club'
              ? 'Añadir fotografía · Galería Club'
              : 'Añadir fotografía · Galería Vidreres'
            : ''
        }
        category={
          modalTarget?.kind === 'slot'
            ? modalTarget.slot.section
            : modalTarget?.kind === 'addGallery'
            ? modalTarget.target
            : 'general'
        }
        initialUrl={
          modalTarget?.kind === 'slot' && modalTarget.startWithCurrent
            ? modalTarget.slot.url
            : ''
        }
        initialGrayscale={
          modalTarget?.kind === 'slot' ? Boolean(modalTarget.slot.grayscale) : false
        }
        aspectHint={
          modalTarget?.kind === 'slot' ? modalTarget.slot.aspectHint : 'landscape'
        }
        onClose={() => setModalTarget(null)}
        onOpenLibrary={onOpenLibrary}
        onSave={handleModalSave}
      />
    </div>
  );
};
