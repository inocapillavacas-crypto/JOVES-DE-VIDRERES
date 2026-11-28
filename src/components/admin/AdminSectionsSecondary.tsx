import React, { useState } from 'react';
import { Download, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react';
import type {
  MediaAsset,
  MemberBenefit,
  MemberBenefitIcon,
  SiteContent,
  SocialActivity,
  Sponsor,
} from '../../shared/types';
import { changeAdminPassword, uploadMediaFiles } from '../../services/api';
import { BilingualField, GalleryManager, PhotoSlotEditor } from './AdminFields';

interface SectionEditorProps {
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
  onOpenLibrary: (onPick: (asset: MediaAsset) => void) => void;
  onUploaded: (assets: MediaAsset[]) => void;
}

/* ================= 6. VIDRERES ================= */
export const VidreresSectionEditor: React.FC<SectionEditorProps> = ({
  draft,
  onChange,
  onOpenLibrary,
  onUploaded,
}) => {
  const { vidreresPage } = draft;
  const updateVidreres = (patch: Partial<SiteContent['vidreresPage']>) =>
    onChange({ ...draft, vidreresPage: { ...vidreresPage, ...patch } });

  const addActivity = () => {
    const act: SocialActivity = {
      id: `act-${Date.now()}`,
      title: { ca: 'Nova activitat social', es: 'Nueva actividad social' },
      category: { ca: 'Activitat social', es: 'Actividad social' },
      description: {
        ca: 'Descripció de l’activitat o col·laboració amb el poble.',
        es: 'Descripción de la actividad o colaboración con el pueblo.',
      },
      photo: {
        id: `act-photo-${Date.now()}`,
        url: '',
        focalX: 50,
        focalY: 50,
        caption: { ca: 'Fotografia de l’activitat', es: 'Fotografía de la actividad' },
        slotLabel: { ca: 'ACTIVITAT SOCIAL', es: 'ACTIVIDAD SOCIAL' },
        isProvisional: true,
        aspect: 'landscape',
      },
    };
    updateVidreres({ activities: [...vidreresPage.activities, act] });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-4xl font-extrabold uppercase text-white">Vidreres</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Portada panoràmica, Pavelló Municipal, La Nostra Gent, activitats socials i galeria del municipi.
        </p>
      </div>

      <PhotoSlotEditor
        title="Portada Panoràmica de Vidreres"
        photo={vidreresPage.heroPhoto}
        onChange={(heroPhoto) => updateVidreres({ heroPhoto })}
        onOpenLibrary={onOpenLibrary}
        onUploaded={onUploaded}
        category="vidreres"
      />

      {/* Vidreres i els Joves */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          Vidreres i els Joves
        </h3>
        {vidreresPage.connectionParagraphs.map((p, idx) => (
          <BilingualField
            key={idx}
            label={`Paràgraf ${idx + 1}`}
            value={p}
            multiline
            rows={3}
            onChange={(nextP) => {
              const next = [...vidreresPage.connectionParagraphs];
              next[idx] = nextP;
              updateVidreres({ connectionParagraphs: next });
            }}
          />
        ))}
        <PhotoSlotEditor
          title="Fotografia Vidreres i els Joves"
          photo={vidreresPage.connectionPhoto}
          onChange={(connectionPhoto) => updateVidreres({ connectionPhoto })}
          onOpenLibrary={onOpenLibrary}
          onUploaded={onUploaded}
          category="vidreres"
        />
      </div>

      {/* El Nostre Pavelló */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          El Nostre Pavelló (CASA NOSTRA.)
        </h3>
        <BilingualField
          label="Descripció del pavelló"
          value={vidreresPage.pavelloDescription}
          multiline
          rows={2}
          onChange={(pavelloDescription) => updateVidreres({ pavelloDescription })}
        />
        <div className="space-y-4">
          {vidreresPage.pavelloPhotos.map((photo, idx) => (
            <PhotoSlotEditor
              key={photo.id}
              title={`Fotografia Pavelló ${idx + 1}`}
              photo={photo}
              onChange={(nextPhoto) => {
                const next = [...vidreresPage.pavelloPhotos];
                next[idx] = nextPhoto;
                updateVidreres({ pavelloPhotos: next });
              }}
              onOpenLibrary={onOpenLibrary}
              onUploaded={onUploaded}
              category="vidreres"
            />
          ))}
        </div>
      </div>

      {/* La Nostra Gent */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">La Nostra Gent</h3>
        <BilingualField
          label="Text La Nostra Gent"
          value={vidreresPage.peopleDescription}
          multiline
          rows={2}
          onChange={(peopleDescription) => updateVidreres({ peopleDescription })}
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {vidreresPage.peoplePhotos.map((photo, idx) => (
            <PhotoSlotEditor
              key={photo.id}
              title={`Fotografia Afició / Gent ${idx + 1}`}
              photo={photo}
              compact
              onChange={(nextPhoto) => {
                const next = [...vidreresPage.peoplePhotos];
                next[idx] = nextPhoto;
                updateVidreres({ peoplePhotos: next });
              }}
              onOpenLibrary={onOpenLibrary}
              onUploaded={onUploaded}
              category="vidreres"
            />
          ))}
        </div>
      </div>

      {/* Social Activities */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-3xl font-extrabold uppercase text-[#FFD600]">
            Més enllà del Futbol Sala ({vidreresPage.activities.length})
          </h3>
          <button
            type="button"
            onClick={addActivity}
            className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase text-black hover:bg-white"
          >
            <Plus className="h-4 w-4" />
            <span>Afegir activitat social</span>
          </button>
        </div>

        {vidreresPage.activities.map((act, idx) => (
          <div key={act.id} className="space-y-4 border border-white/15 bg-[#111111] p-5">
            <div className="flex items-center justify-between">
              <p className="font-display text-2xl font-bold text-white">{act.title.ca}</p>
              <button
                type="button"
                onClick={() =>
                  updateVidreres({
                    activities: vidreresPage.activities.filter((a) => a.id !== act.id),
                  })
                }
                className="inline-flex items-center gap-1 border border-red-500/40 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar</span>
              </button>
            </div>

            <BilingualField
              label="Títol de l’activitat"
              value={act.title}
              onChange={(title) => {
                const next = [...vidreresPage.activities];
                next[idx] = { ...act, title };
                updateVidreres({ activities: next });
              }}
            />
            <BilingualField
              label="Categoria (ex. Esdeveniment solidari, Celebració...)"
              value={act.category}
              onChange={(category) => {
                const next = [...vidreresPage.activities];
                next[idx] = { ...act, category };
                updateVidreres({ activities: next });
              }}
            />
            <BilingualField
              label="Descripció"
              value={act.description}
              multiline
              rows={2}
              onChange={(description) => {
                const next = [...vidreresPage.activities];
                next[idx] = { ...act, description };
                updateVidreres({ activities: next });
              }}
            />
            <PhotoSlotEditor
              title={`Fotografia de ${act.title.ca}`}
              photo={act.photo}
              onChange={(photo) => {
                const next = [...vidreresPage.activities];
                next[idx] = { ...act, photo };
                updateVidreres({ activities: next });
              }}
              onOpenLibrary={onOpenLibrary}
              onUploaded={onUploaded}
              category="vidreres"
            />
          </div>
        ))}
      </div>

      {/* Vidreres Gallery */}
      <GalleryManager
        title="Galeria de Vidreres"
        photos={vidreresPage.gallery}
        onChange={(gallery) => updateVidreres({ gallery })}
        onOpenLibrary={onOpenLibrary}
        onUploaded={onUploaded}
        category="vidreres"
      />

      {/* El nostre fotògraf — Stanis */}
      <div className="space-y-4 border border-[#FFD600]/30 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          El nostre fotògraf (Stanis)
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-mono text-neutral-400">ENLLAÇ INSTAGRAM</span>
            <input
              type="url"
              value={vidreresPage.photographer.instagramUrl}
              onChange={(e) =>
                updateVidreres({
                  photographer: { ...vidreresPage.photographer, instagramUrl: e.target.value },
                })
              }
              className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-mono text-neutral-400">USUARI INSTAGRAM (@)</span>
            <input
              type="text"
              value={vidreresPage.photographer.instagramHandle}
              onChange={(e) =>
                updateVidreres({
                  photographer: { ...vidreresPage.photographer, instagramHandle: e.target.value },
                })
              }
              className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
            />
          </label>
        </div>
        <BilingualField
          label="Títol del reconeixement"
          value={vidreresPage.photographer.title}
          onChange={(title) =>
            updateVidreres({ photographer: { ...vidreresPage.photographer, title } })
          }
        />
        <BilingualField
          label="Text del reconeixement"
          value={vidreresPage.photographer.text}
          multiline
          rows={3}
          onChange={(text) =>
            updateVidreres({ photographer: { ...vidreresPage.photographer, text } })
          }
        />
        <PhotoSlotEditor
          title="Fotografia d'en Stanis (El nostre fotògraf)"
          photo={vidreresPage.photographer.photo}
          onChange={(photo) =>
            updateVidreres({ photographer: { ...vidreresPage.photographer, photo } })
          }
          onOpenLibrary={onOpenLibrary}
          onUploaded={onUploaded}
          category="vidreres"
        />
      </div>

      {/* Closing Banner Photo */}
      <PhotoSlotEditor
        title="Fotografia final (SOM JOVES. SOM VIDRERES.)"
        photo={vidreresPage.closingPhoto}
        onChange={(closingPhoto) => updateVidreres({ closingPhoto })}
        onOpenLibrary={onOpenLibrary}
        onUploaded={onUploaded}
        category="vidreres"
      />
    </div>
  );
};

/* ================= 6B. SOCIS ================= */
const BENEFIT_ICON_OPTIONS: Array<{ value: MemberBenefitIcon; label: string }> = [
  { value: 'scarf', label: 'Bufanda / Etiqueta' },
  { value: 'shirt', label: 'Samarreta' },
  { value: 'card', label: 'Carnet digital' },
  { value: 'catering', label: 'Càtering' },
  { value: 'info', label: 'Informació' },
  { value: 'events', label: 'Esdeveniments' },
];

export const SocisSectionEditor: React.FC<SectionEditorProps> = ({
  draft,
  onChange,
  onOpenLibrary,
  onUploaded,
}) => {
  const { socisPage } = draft;
  const updateSocis = (patch: Partial<SiteContent['socisPage']>) =>
    onChange({ ...draft, socisPage: { ...socisPage, ...patch } });

  const addBenefit = () => {
    const nextBenefit: MemberBenefit = {
      id: `benefit-${Date.now()}`,
      icon: 'events',
      title: { ca: 'NOU PRIVILEGI', es: 'NUEVO PRIVILEGIO' },
      description: {
        ca: 'Descripció breu de l’avantatge per als socis.',
        es: 'Descripción breve de la ventaja para los socios.',
      },
      photo: {
        id: `socis-benefit-${Date.now()}`,
        url: '',
        focalX: 50,
        focalY: 50,
        caption: { ca: 'Avantatge de soci', es: 'Ventaja de socio' },
        slotLabel: { ca: 'PRIVILEGI SOCI', es: 'PRIVILEGIO SOCIO' },
        isProvisional: false,
        aspect: 'landscape',
      },
    };
    updateSocis({ benefits: [...socisPage.benefits, nextBenefit] });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-4xl font-extrabold uppercase text-white">Socis</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Edita la portada, la quota anual, els textos, els privilegis del pack de soci i totes les fotografies.
        </p>
      </div>

      {/* Portada */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">1. Portada</h3>
        <BilingualField
          label="Títol principal — Línia 1"
          value={socisPage.heroTitleLine1}
          onChange={(heroTitleLine1) => updateSocis({ heroTitleLine1 })}
        />
        <BilingualField
          label="Títol principal — Línia 2 (groc)"
          value={socisPage.heroTitleLine2}
          onChange={(heroTitleLine2) => updateSocis({ heroTitleLine2 })}
        />
        <PhotoSlotEditor
          title="Fotografia de portada (Socis)"
          photo={socisPage.heroPhoto}
          onChange={(heroPhoto) => updateSocis({ heroPhoto })}
          onOpenLibrary={onOpenLibrary}
          onUploaded={onUploaded}
          category="socis"
        />
      </div>

      {/* Què significa ser soci? */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          2. Què significa ser soci?
        </h3>
        <BilingualField
          label="Títol de l’apartat"
          value={socisPage.meaningTitle}
          onChange={(meaningTitle) => updateSocis({ meaningTitle })}
        />
        {socisPage.meaningParagraphs.map((p, idx) => (
          <BilingualField
            key={idx}
            label={`Paràgraf ${idx + 1}`}
            value={p}
            multiline
            rows={3}
            onChange={(nextP) => {
              const next = [...socisPage.meaningParagraphs];
              next[idx] = nextP;
              updateSocis({ meaningParagraphs: next });
            }}
          />
        ))}
      </div>

      {/* Preu */}
      <div className="space-y-4 border border-[#FFD600]/30 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          3. Preu i quota anual
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-mono text-neutral-400">IMPORT (ex. 20 €)</span>
            <input
              type="text"
              value={socisPage.priceValue}
              onChange={(e) => updateSocis({ priceValue: e.target.value })}
              className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
            />
          </label>
          <BilingualField
            label="Període (ex. / ANY · / AÑO)"
            value={socisPage.pricePeriod}
            onChange={(pricePeriod) => updateSocis({ pricePeriod })}
          />
        </div>
        <BilingualField
          label="Nota sobre temporada i renovació anual del pack"
          value={socisPage.priceNote}
          multiline
          rows={2}
          onChange={(priceNote) => updateSocis({ priceNote })}
        />
      </div>

      {/* Privilegis */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-3xl font-extrabold uppercase text-[#FFD600]">
            4. Privilegis de ser soci ({socisPage.benefits.length})
          </h3>
          <button
            type="button"
            onClick={addBenefit}
            className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase text-black hover:bg-white"
          >
            <Plus className="h-4 w-4" />
            <span>Afegir privilegi</span>
          </button>
        </div>

        {socisPage.benefits.map((benefit, idx) => (
          <div key={benefit.id} className="space-y-4 border border-white/15 bg-[#111111] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-2xl font-bold text-white">
                {String(idx + 1).padStart(2, '0')} · {benefit.title.ca}
              </p>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Icona de ${benefit.title.ca}`}
                  value={benefit.icon}
                  onChange={(e) => {
                    const next = [...socisPage.benefits];
                    next[idx] = { ...benefit, icon: e.target.value as MemberBenefitIcon };
                    updateSocis({ benefits: next });
                  }}
                  className="border border-white/15 bg-black px-2.5 py-1.5 text-xs text-white"
                >
                  {BENEFIT_ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    updateSocis({
                      benefits: socisPage.benefits.filter((b) => b.id !== benefit.id),
                    })
                  }
                  className="inline-flex items-center gap-1 border border-red-500/40 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Eliminar</span>
                </button>
              </div>
            </div>

            <BilingualField
              label="Títol del privilegi"
              value={benefit.title}
              onChange={(title) => {
                const next = [...socisPage.benefits];
                next[idx] = { ...benefit, title };
                updateSocis({ benefits: next });
              }}
            />
            <BilingualField
              label="Descripció breu"
              value={benefit.description}
              onChange={(description) => {
                const next = [...socisPage.benefits];
                next[idx] = { ...benefit, description };
                updateSocis({ benefits: next });
              }}
            />
            <PhotoSlotEditor
              title={`Fotografia de ${benefit.title.ca} (opcional — si queda buida es mostra la icona)`}
              photo={benefit.photo}
              compact
              onChange={(photo) => {
                const next = [...socisPage.benefits];
                next[idx] = { ...benefit, photo };
                updateSocis({ benefits: next });
              }}
              onOpenLibrary={onOpenLibrary}
              onUploaded={onUploaded}
              category="socis"
            />
          </div>
        ))}
      </div>

      {/* Crida a l'acció */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          5. Crida a l’acció final
        </h3>
        <BilingualField
          label="Frase principal"
          value={socisPage.ctaLine1}
          onChange={(ctaLine1) => updateSocis({ ctaLine1 })}
        />
        <BilingualField
          label="Subtítol en groc"
          value={socisPage.ctaLine2}
          onChange={(ctaLine2) => updateSocis({ ctaLine2 })}
        />
        <BilingualField
          label="Text del botó (enllaça a jovesdevidrerescfs@gmail.com)"
          value={socisPage.ctaButton}
          onChange={(ctaButton) => updateSocis({ ctaButton })}
        />
      </div>
    </div>
  );
};

/* ================= 7. PATROCINADORS ================= */
export const SponsorsSectionEditor: React.FC<SectionEditorProps> = ({
  draft,
  onChange,
  onOpenLibrary,
  onUploaded,
}) => {
  const { sponsors } = draft.clubPage;
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const updateSponsors = (next: Sponsor[]) =>
    onChange({ ...draft, clubPage: { ...draft.clubPage, sponsors: next } });

  const addSponsor = () => {
    updateSponsors([
      ...sponsors,
      {
        id: `sp-${Date.now()}`,
        name: 'Nou Patrocinador',
        tier: { ca: 'Col·laborador Oficial', es: 'Colaborador Oficial' },
        websiteUrl: '',
        logoUrl: '',
        isProvisional: false,
      },
    ]);
  };

  const handleLogoUpload = async (sponsorIdx: number, file: File) => {
    const sp = sponsors[sponsorIdx];
    setUploadingId(sp.id);
    try {
      const created = await uploadMediaFiles([file], 'patrocinadors');
      if (created[0]) {
        onUploaded(created);
        const next = [...sponsors];
        next[sponsorIdx] = { ...sp, logoUrl: created[0].url, isProvisional: false };
        updateSponsors(next);
      }
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-4xl font-extrabold uppercase text-white">
            Patrocinadors
          </h2>
          <p className="mt-1 text-sm text-neutral-400">
            Afegeix logotips, noms i enllaços a les webs dels patrocinadors i col·laboradors.
          </p>
        </div>
        <button
          type="button"
          onClick={addSponsor}
          className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase text-black hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          <span>Afegir patrocinador</span>
        </button>
      </div>

      <div className="space-y-4">
        {sponsors.map((sp, idx) => (
          <div key={sp.id} className="space-y-4 border border-white/12 bg-[#111111] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-28 items-center justify-center border border-white/15 bg-white p-2">
                  {sp.logoUrl ? (
                    <img src={sp.logoUrl} alt={sp.name} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="text-[10px] font-mono text-neutral-500">SENSE LOGO</span>
                  )}
                </div>
                <p className="font-display text-2xl font-bold text-white">{sp.name}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 bg-[#FFD600] px-3 py-1.5 text-xs font-semibold text-black hover:bg-white">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingId === sp.id ? 'Subiendo...' : sp.logoUrl ? 'Cambiar fotografía' : 'Añadir fotografía'}</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleLogoUpload(idx, f);
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    onOpenLibrary((asset) => {
                      const next = [...sponsors];
                      next[idx] = { ...sp, logoUrl: asset.url, isProvisional: false };
                      updateSponsors(next);
                    })
                  }
                  className="border border-white/20 px-3 py-1.5 text-xs text-white hover:border-[#FFD600]"
                >
                  Biblioteca
                </button>
                <button
                  type="button"
                  onClick={() => updateSponsors(sponsors.filter((item) => item.id !== sp.id))}
                  className="border border-red-500/40 p-1.5 text-red-400 hover:bg-red-500/10"
                  aria-label={`Eliminar ${sp.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-[11px] font-mono text-neutral-400">NOM</span>
                <input
                  type="text"
                  value={sp.name}
                  onChange={(e) => {
                    const next = [...sponsors];
                    next[idx] = { ...sp, name: e.target.value, isProvisional: false };
                    updateSponsors(next);
                  }}
                  className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-mono text-neutral-400">
                  WEB (https://...)
                </span>
                <input
                  type="url"
                  placeholder="https://exemple.cat"
                  value={sp.websiteUrl}
                  onChange={(e) => {
                    const next = [...sponsors];
                    next[idx] = { ...sp, websiteUrl: e.target.value };
                    updateSponsors(next);
                  }}
                  className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
                />
              </label>
            </div>

            <BilingualField
              label="Categoria de col·laboració"
              value={sp.tier}
              onChange={(tier) => {
                const next = [...sponsors];
                next[idx] = { ...sp, tier };
                updateSponsors(next);
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ================= 9. IDIOMES ================= */
export const LanguagesSectionEditor: React.FC<{
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
}> = ({ draft, onChange }) => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-4xl font-extrabold uppercase text-white">
          Idiomes (CAT | ES)
        </h2>
        <p className="mt-1 text-sm text-neutral-400">
          Edita els textos principals en català i castellà en paral·lel. El català és l’idioma predeterminat.
        </p>
      </div>

      <div className="border border-[#FFD600]/30 bg-[#111111] p-5 text-xs text-neutral-300 space-y-1">
        <p className="font-mono text-[#FFD600] uppercase">REGLA D’IDENTITAT LINGÜÍSTICA</p>
        <p>
          El nom oficial <strong className="text-white">{draft.general.clubName}</strong> i el lema{' '}
          <strong className="text-[#FFD600]">
            {draft.general.mottoLine1} {draft.general.mottoLine2}
          </strong>{' '}
          es conserven sempre en català a totes dues versions.
        </p>
      </div>

      <div className="space-y-5 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          Menú de Navegació (5 pàgines fixes)
        </h3>
        <BilingualField
          label="Pàgina 1 (Club)"
          value={draft.nav.club}
          onChange={(club) => onChange({ ...draft, nav: { ...draft.nav, club } })}
        />
        <BilingualField
          label="Pàgina 2 (Palmarès)"
          value={draft.nav.palmares}
          onChange={(palmares) => onChange({ ...draft, nav: { ...draft.nav, palmares } })}
        />
        <BilingualField
          label="Pàgina 3 (Història)"
          value={draft.nav.historia}
          onChange={(historia) => onChange({ ...draft, nav: { ...draft.nav, historia } })}
        />
        <BilingualField
          label="Pàgina 4 (Vidreres)"
          value={draft.nav.vidreres}
          onChange={(vidreres) => onChange({ ...draft, nav: { ...draft.nav, vidreres } })}
        />
        <BilingualField
          label="Pàgina 5 (Socis)"
          value={draft.nav.socis}
          onChange={(socis) => onChange({ ...draft, nav: { ...draft.nav, socis } })}
        />
      </div>

      <div className="space-y-5 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          Títols de Portades i Frases Destacades
        </h3>
        <BilingualField
          label="Portada Palmarès — Subtítol"
          value={draft.palmaresPage.heroSubtitle}
          onChange={(heroSubtitle) =>
            onChange({ ...draft, palmaresPage: { ...draft.palmaresPage, heroSubtitle } })
          }
        />
        <BilingualField
          label="Portada Història — Títol"
          value={draft.historiaPage.heroTitle}
          onChange={(heroTitle) =>
            onChange({ ...draft, historiaPage: { ...draft.historiaPage, heroTitle } })
          }
        />
        <BilingualField
          label="Portada Història — Subtítol"
          value={draft.historiaPage.heroSubtitle}
          onChange={(heroSubtitle) =>
            onChange({ ...draft, historiaPage: { ...draft.historiaPage, heroSubtitle } })
          }
        />
        <BilingualField
          label="Portada Vidreres — Línia 1"
          value={draft.vidreresPage.heroTitleLine1}
          onChange={(heroTitleLine1) =>
            onChange({ ...draft, vidreresPage: { ...draft.vidreresPage, heroTitleLine1 } })
          }
        />
        <BilingualField
          label="Portada Vidreres — Línia 2"
          value={draft.vidreresPage.heroTitleLine2}
          onChange={(heroTitleLine2) =>
            onChange({ ...draft, vidreresPage: { ...draft.vidreresPage, heroTitleLine2 } })
          }
        />
        {draft.historiaPage.quotes.map((q, idx) => (
          <BilingualField
            key={idx}
            label={`Frase destacada Història #${idx + 1}`}
            value={q}
            onChange={(nextQ) => {
              const nextQuotes = [...draft.historiaPage.quotes];
              nextQuotes[idx] = nextQ;
              onChange({
                ...draft,
                historiaPage: { ...draft.historiaPage, quotes: nextQuotes },
              });
            }}
          />
        ))}
      </div>
    </div>
  );
};

/* ================= 10. CONFIGURACIÓ ================= */
export const SettingsSectionEditor: React.FC<{
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
  authMode: 'env' | 'db' | 'claim';
}> = ({ draft, onChange, authMode }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setPwdMsg(null);
    try {
      await changeAdminPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPwdMsg({ type: 'ok', text: 'Contrasenya actualitzada correctament.' });
    } catch (err) {
      setPwdMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'No s’ha pogut actualitzar la contrasenya.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `joves-de-vidreres-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-4xl font-extrabold uppercase text-white">Configuració</h2>
        <p className="mt-1 text-sm text-neutral-400">
          SEO, textos legals, seguretat del panell i còpia de seguretat del contingut.
        </p>
      </div>

      {/* SEO */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          Optimització SEO i Metadades
        </h3>
        <BilingualField
          label="Títol SEO (<title>)"
          value={draft.seo.title}
          onChange={(title) => onChange({ ...draft, seo: { ...draft.seo, title } })}
        />
        <BilingualField
          label="Descripció SEO (<meta description>)"
          value={draft.seo.description}
          multiline
          rows={2}
          onChange={(description) => onChange({ ...draft, seo: { ...draft.seo, description } })}
        />
      </div>

      {/* Legal Notices */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          Avís Legal, Privacitat i Cookies
        </h3>
        <BilingualField
          label="Text d’Avís Legal"
          value={draft.legal.legalNoticeBody}
          multiline
          rows={4}
          onChange={(legalNoticeBody) =>
            onChange({ ...draft, legal: { ...draft.legal, legalNoticeBody } })
          }
        />
        <BilingualField
          label="Text de Política de Privacitat"
          value={draft.legal.privacyBody}
          multiline
          rows={4}
          onChange={(privacyBody) =>
            onChange({ ...draft, legal: { ...draft.legal, privacyBody } })
          }
        />
        <BilingualField
          label="Text de Política de Cookies"
          value={draft.legal.cookiesBody}
          multiline
          rows={4}
          onChange={(cookiesBody) =>
            onChange({ ...draft, legal: { ...draft.legal, cookiesBody } })
          }
        />
      </div>

      {/* Security / Change Admin Password */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#FFD600]" />
          <h3 className="font-display text-2xl font-bold uppercase text-white">
            Seguretat d’Administració
          </h3>
        </div>
        {authMode === 'env' ? (
          <p className="text-xs text-neutral-400">
            L’accés està controlat per la variable d’entorn segura <code className="text-[#FFD600]">ADMIN_PASSWORD</code> del servidor. Modifica-la als secrets del servidor per canviar-la.
          </p>
        ) : (
          <form onSubmit={handlePasswordChange} className="max-w-md space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs font-mono text-neutral-400">
                Contrasenya actual
              </span>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-mono text-neutral-400">
                Nova contrasenya (mínim 8 caràcters)
              </span>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
              />
            </label>
            {pwdMsg && (
              <p className={`text-xs ${pwdMsg.type === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>
                {pwdMsg.text}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="bg-[#FFD600] px-5 py-2 text-xs font-bold uppercase text-black hover:bg-white disabled:opacity-50"
            >
              {busy ? 'Actualitzant...' : 'Canviar contrasenya'}
            </button>
          </form>
        )}
      </div>

      {/* Backup & Portability */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-white/12 bg-[#111111] p-5">
        <div>
          <h3 className="font-display text-2xl font-bold uppercase text-white">
            Còpia de seguretat i Portabilitat
          </h3>
          <p className="mt-1 text-xs text-neutral-400">
            Descarrega tot el contingut del club en JSON. La web es pot allotjar amb domini propi a qualsevol servidor Node.js.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center gap-2 border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:border-[#FFD600] hover:text-[#FFD600]"
        >
          <Download className="h-4 w-4" />
          <span>Exportar JSON</span>
        </button>
      </div>
    </div>
  );
};
