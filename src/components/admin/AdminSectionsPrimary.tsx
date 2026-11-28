import React, { useRef, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import type { MediaAsset, Milestone, MilestoneType, Player, SiteContent, StaffMember, TimelineEntry } from '../../shared/types';
import { OFFICIAL_CREST_URL } from '../../shared/defaultContent';
import { sortMilestonesChronologically } from '../../shared/cmsLogic';
import { uploadMediaFiles } from '../../services/api';
import { ClubCrest } from '../ClubCrest';
import { BilingualField, GalleryManager, PhotoSlotEditor } from './AdminFields';

interface SectionEditorProps {
  draft: SiteContent;
  onChange: (next: SiteContent) => void;
  onOpenLibrary: (onPick: (asset: MediaAsset) => void) => void;
  onUploaded: (assets: MediaAsset[]) => void;
}

/* ================= 1. GENERAL ================= */
export const GeneralSectionEditor: React.FC<SectionEditorProps> = ({
  draft,
  onChange,
  onOpenLibrary,
  onUploaded,
}) => {
  const crestInputRef = useRef<HTMLInputElement>(null);
  const [uploadingCrest, setUploadingCrest] = useState(false);

  const handleCrestUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCrest(true);
    try {
      const created = await uploadMediaFiles([file], 'general');
      if (created[0]) {
        onUploaded(created);
        onChange({
          ...draft,
          general: { ...draft.general, crestUrl: created[0].url },
        });
      }
    } finally {
      setUploadingCrest(false);
      if (crestInputRef.current) crestInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-4xl font-extrabold uppercase text-white">General</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Identitat oficial del club, escut, contacte, pavelló i xarxes socials.
        </p>
      </div>

      {/* Official Protected Identity */}
      <div className="border border-[#FFD600]/30 bg-[#111111] p-5 space-y-2">
        <p className="font-mono text-xs tracking-widest text-[#FFD600] uppercase">
          IDENTITAT OFICIAL FIXA EN CATALÀ
        </p>
        <p className="font-display text-2xl font-extrabold uppercase text-white">
          {draft.general.clubName} · {draft.general.foundedYear}
        </p>
        <p className="font-display text-xl font-bold text-[#FFD600]">
          {draft.general.mottoLine1} {draft.general.mottoLine2}
        </p>
        <p className="text-xs text-neutral-400">
          El nom oficial i el lema es mantenen sempre en català independentment de l’idioma seleccionat.
        </p>
      </div>

      {/* Club Crest */}
      <div className="border border-white/12 bg-[#111111] p-5 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center border border-white/15 bg-black p-2">
            <ClubCrest crestUrl={draft.general.crestUrl} size={64} />
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-white">
              Escut oficial del club
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              Recomanat: PNG o WebP amb fons transparent.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            ref={crestInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleCrestUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingCrest}
            onClick={() => crestInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold text-black hover:bg-white"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploadingCrest ? 'Subiendo...' : 'Cambiar fotografía'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onOpenLibrary((asset) =>
                onChange({ ...draft, general: { ...draft.general, crestUrl: asset.url } })
              )
            }
            className="border border-white/20 px-4 py-2 text-xs text-white hover:border-[#FFD600]"
          >
            Triar de biblioteca
          </button>
          {draft.general.crestUrl !== OFFICIAL_CREST_URL && (
            <button
              type="button"
              onClick={() =>
                onChange({ ...draft, general: { ...draft.general, crestUrl: OFFICIAL_CREST_URL } })
              }
              className="border border-white/25 px-3 py-2 text-xs text-neutral-300 hover:border-[#FFD600] hover:text-[#FFD600]"
            >
              Restaurar escut oficial
            </button>
          )}
        </div>
      </div>

      {/* Contact & Social Inputs */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 border border-white/12 bg-[#111111] p-5">
        <label className="block">
          <span className="mb-1 block text-xs font-mono uppercase text-neutral-400">
            Any de fundació
          </span>
          <input
            type="text"
            value={draft.general.foundedYear}
            onChange={(e) =>
              onChange({ ...draft, general: { ...draft.general, foundedYear: e.target.value } })
            }
            className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-mono uppercase text-neutral-400">
            Correu electrònic de contacte
          </span>
          <input
            type="email"
            value={draft.general.contactEmail}
            onChange={(e) =>
              onChange({ ...draft, general: { ...draft.general, contactEmail: e.target.value } })
            }
            className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-mono uppercase text-neutral-400">
            Enllaç d’Instagram
          </span>
          <input
            type="url"
            value={draft.general.instagramUrl}
            onChange={(e) =>
              onChange({ ...draft, general: { ...draft.general, instagramUrl: e.target.value } })
            }
            className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-mono uppercase text-neutral-400">
            Usuari d’Instagram (@)
          </span>
          <input
            type="text"
            value={draft.general.instagramHandle}
            onChange={(e) =>
              onChange({ ...draft, general: { ...draft.general, instagramHandle: e.target.value } })
            }
            className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-mono uppercase text-neutral-400">
            Nom del pavelló
          </span>
          <input
            type="text"
            value={draft.general.venueName}
            onChange={(e) =>
              onChange({ ...draft, general: { ...draft.general, venueName: e.target.value } })
            }
            className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-mono uppercase text-neutral-400">
            Cerca Google Maps del pavelló
          </span>
          <input
            type="text"
            value={draft.general.venueQuery}
            onChange={(e) =>
              onChange({ ...draft, general: { ...draft.general, venueQuery: e.target.value } })
            }
            className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
          />
        </label>

        <div className="md:col-span-2">
          <BilingualField
            label="Adreça visible al peu de pàgina"
            value={draft.general.venueAddress}
            onChange={(venueAddress) =>
              onChange({ ...draft, general: { ...draft.general, venueAddress } })
            }
          />
        </div>
      </div>
    </div>
  );
};

/* ================= 2. CLUB ================= */
export const ClubSectionEditor: React.FC<SectionEditorProps> = ({
  draft,
  onChange,
  onOpenLibrary,
  onUploaded,
}) => {
  const { clubPage } = draft;
  const updateClub = (patch: Partial<SiteContent['clubPage']>) =>
    onChange({ ...draft, clubPage: { ...clubPage, ...patch } });

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-4xl font-extrabold uppercase text-white">Pàgina Club</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Portada principal, Qui som?, els quatre valors, xifres destacades, galeria i xarxes socials.
        </p>
      </div>

      {/* Hero Photo */}
      <PhotoSlotEditor
        title="Portada Principal (Fotografia a pantalla completa)"
        photo={clubPage.heroPhoto}
        onChange={(heroPhoto) => updateClub({ heroPhoto })}
        onOpenLibrary={onOpenLibrary}
        onUploaded={onUploaded}
        category="club"
      />

      {/* Qui Som */}
      <div className="space-y-5 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">Qui Som?</h3>
        <BilingualField
          label="Títol principal"
          value={clubPage.aboutTitle}
          onChange={(aboutTitle) => updateClub({ aboutTitle })}
        />
        {clubPage.aboutParagraphs.map((para, idx) => (
          <BilingualField
            key={idx}
            label={`Paràgraf ${idx + 1}`}
            value={para}
            multiline
            rows={3}
            onChange={(nextPara) => {
              const next = [...clubPage.aboutParagraphs];
              next[idx] = nextPara;
              updateClub({ aboutParagraphs: next });
            }}
          />
        ))}
        <BilingualField
          label="Frase destacada"
          value={clubPage.aboutHighlight}
          onChange={(aboutHighlight) => updateClub({ aboutHighlight })}
        />

        <div className="grid grid-cols-1 gap-4 pt-2 lg:grid-cols-2">
          {clubPage.aboutPhotos.map((photo, idx) => (
            <PhotoSlotEditor
              key={photo.id}
              title={idx === 0 ? 'Fotografia antiga (Arxiu)' : 'Fotografia actual'}
              photo={photo}
              compact
              onChange={(nextPhoto) => {
                const next = [...clubPage.aboutPhotos];
                next[idx] = nextPhoto;
                updateClub({ aboutPhotos: next });
              }}
              onOpenLibrary={onOpenLibrary}
              onUploaded={onUploaded}
              category="club"
            />
          ))}
        </div>
      </div>

      {/* Values */}
      <div className="space-y-5 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          Els Nostres Valors (AMISTAT · ROCK AND ROLL · PASSIÓ · VIDRERES)
        </h3>
        {clubPage.values.map((val, idx) => (
          <div key={val.id} className="space-y-4 border-t border-white/10 pt-5">
            <p className="font-display text-2xl font-extrabold text-white">{val.title}</p>
            <BilingualField
              label="Descripció del valor"
              value={val.description}
              multiline
              rows={2}
              onChange={(description) => {
                const next = [...clubPage.values];
                next[idx] = { ...val, description };
                updateClub({ values: next });
              }}
            />
            <PhotoSlotEditor
              title={`Fotografia de ${val.title}`}
              photo={val.photo}
              onChange={(photo) => {
                const next = [...clubPage.values];
                next[idx] = { ...val, photo };
                updateClub({ values: next });
              }}
              onOpenLibrary={onOpenLibrary}
              onUploaded={onUploaded}
              category="club"
            />
          </div>
        ))}
      </div>

      {/* Club in Figures */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          El Club en Xifres
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {clubPage.stats.map((stat, idx) => (
            <div key={stat.id} className="space-y-3 border border-white/10 bg-black p-4">
              <label className="block">
                <span className="mb-1 block text-[11px] font-mono text-[#FFD600]">XIFRA</span>
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) => {
                    const next = [...clubPage.stats];
                    next[idx] = { ...stat, value: e.target.value };
                    updateClub({ stats: next });
                  }}
                  className="w-full border border-white/15 bg-[#111111] px-3 py-2 font-display text-2xl font-bold text-white"
                />
              </label>
              <BilingualField
                label="Etiqueta"
                value={stat.label}
                onChange={(label) => {
                  const next = [...clubPage.stats];
                  next[idx] = { ...stat, label };
                  updateClub({ stats: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Club Photo Gallery */}
      <GalleryManager
        title="Galeria Fotogràfica del Club"
        photos={clubPage.gallery}
        onChange={(gallery) => updateClub({ gallery })}
        onOpenLibrary={onOpenLibrary}
        onUploaded={onUploaded}
        category="club"
        showCategorySelect
      />

      {/* Social CTA */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <h3 className="font-display text-2xl font-bold uppercase text-[#FFD600]">
          Secció Xarxes Socials
        </h3>
        <BilingualField
          label="Text destacat"
          value={clubPage.socialHeading}
          onChange={(socialHeading) => updateClub({ socialHeading })}
        />
        <BilingualField
          label="Subtítol"
          value={clubPage.socialSubtext}
          multiline
          rows={2}
          onChange={(socialSubtext) => updateClub({ socialSubtext })}
        />
        <PhotoSlotEditor
          title="Fotografia de fons Xarxes Socials"
          photo={clubPage.socialPhoto}
          onChange={(socialPhoto) => updateClub({ socialPhoto })}
          onOpenLibrary={onOpenLibrary}
          onUploaded={onUploaded}
          category="club"
        />
      </div>
    </div>
  );
};

/* ================= 3. EQUIPO ================= */
export const TeamSectionEditor: React.FC<SectionEditorProps> = ({
  draft,
  onChange,
  onOpenLibrary,
  onUploaded,
}) => {
  const { team } = draft.clubPage;
  const updateTeam = (patch: Partial<SiteContent['clubPage']['team']>) =>
    onChange({
      ...draft,
      clubPage: { ...draft.clubPage, team: { ...team, ...patch } },
    });

  const addPlayer = () => {
    const newPlayer: Player = {
      id: `player-${Date.now()}`,
      name: 'Nou Jugador',
      dorsal: String(team.players.length + 1),
      position: { ca: 'Ala', es: 'Ala' },
      isProvisionalSlot: false,
      photo: {
        id: `player-photo-${Date.now()}`,
        url: '',
        focalX: 50,
        focalY: 25,
        caption: { ca: 'Retrat jugador', es: 'Retrato jugador' },
        slotLabel: { ca: 'RETRAT JUGADOR', es: 'RETRATO JUGADOR' },
        isProvisional: true,
        aspect: 'portrait',
      },
    };
    updateTeam({ players: [...team.players, newPlayer] });
  };

  const addStaff = () => {
    const newStaff: StaffMember = {
      id: `staff-${Date.now()}`,
      name: 'Nou Membre Cos Tècnic',
      role: { ca: 'Entrenador / Delegat', es: 'Entrenador / Delegado' },
      isProvisionalSlot: false,
      photo: {
        id: `staff-photo-${Date.now()}`,
        url: '',
        focalX: 50,
        focalY: 25,
        caption: { ca: 'Cos tècnic', es: 'Cuerpo técnico' },
        slotLabel: { ca: 'COS TÈCNIC', es: 'CUERPO TÉCNICO' },
        isProvisional: true,
        aspect: 'portrait',
      },
    };
    updateTeam({ staff: [...team.staff, newStaff] });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-4xl font-extrabold uppercase text-white">Equip Sènior</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Gestiona la temporada actual, categoria esportiva, foto oficial, plantilla de jugadors i cos tècnic.
        </p>
      </div>

      {/* Season & Category */}
      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <label className="block max-w-xs">
          <span className="mb-1 block text-xs font-mono uppercase text-[#FFD600]">
            Temporada actual
          </span>
          <input
            type="text"
            value={team.season}
            onChange={(e) => updateTeam({ season: e.target.value })}
            className="w-full border border-white/15 bg-black px-3 py-2 font-mono text-sm text-white"
          />
        </label>
        <BilingualField
          label="Categoria esportiva"
          value={team.category}
          onChange={(category) => updateTeam({ category })}
        />
      </div>

      <PhotoSlotEditor
        title="Fotografia Oficial de l’Equip"
        photo={team.teamPhoto}
        onChange={(teamPhoto) => updateTeam({ teamPhoto })}
        onOpenLibrary={onOpenLibrary}
        onUploaded={onUploaded}
        category="equip"
      />

      {/* Players */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-3xl font-extrabold uppercase text-[#FFD600]">
            Jugadors ({team.players.length})
          </h3>
          <button
            type="button"
            onClick={addPlayer}
            className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase text-black hover:bg-white"
          >
            <Plus className="h-4 w-4" />
            <span>Afegir jugador</span>
          </button>
        </div>

        <div className="space-y-5">
          {team.players.map((player, idx) => (
            <div key={player.id} className="space-y-4 border border-white/12 bg-[#111111] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-display text-2xl font-bold text-white">
                  #{player.dorsal} · {player.name}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    updateTeam({ players: team.players.filter((p) => p.id !== player.id) })
                  }
                  className="inline-flex items-center gap-1.5 border border-red-500/40 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Eliminar</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block sm:col-span-2">
                  <span className="mb-1 block text-[11px] font-mono text-neutral-400">NOM</span>
                  <input
                    type="text"
                    value={player.name}
                    onChange={(e) => {
                      const next = [...team.players];
                      next[idx] = { ...player, name: e.target.value, isProvisionalSlot: false };
                      updateTeam({ players: next });
                    }}
                    className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-[11px] font-mono text-[#FFD600]">DORSAL</span>
                  <input
                    type="text"
                    value={player.dorsal}
                    onChange={(e) => {
                      const next = [...team.players];
                      next[idx] = { ...player, dorsal: e.target.value };
                      updateTeam({ players: next });
                    }}
                    className="w-full border border-white/15 bg-black px-3 py-2 font-mono text-sm text-white"
                  />
                </label>
              </div>

              <BilingualField
                label="Posició / Demarcació"
                value={player.position}
                onChange={(position) => {
                  const next = [...team.players];
                  next[idx] = { ...player, position };
                  updateTeam({ players: next });
                }}
              />

              <PhotoSlotEditor
                title={`Retrat de ${player.name}`}
                photo={player.photo}
                compact
                onChange={(photo) => {
                  const next = [...team.players];
                  next[idx] = { ...player, photo };
                  updateTeam({ players: next });
                }}
                onOpenLibrary={onOpenLibrary}
                onUploaded={onUploaded}
                category="equip"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Coaching Staff */}
      <div className="space-y-4 border-t border-white/12 pt-8">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-3xl font-extrabold uppercase text-[#FFD600]">
            Cos Tècnic ({team.staff.length})
          </h3>
          <button
            type="button"
            onClick={addStaff}
            className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase text-black hover:bg-white"
          >
            <Plus className="h-4 w-4" />
            <span>Afegir membre</span>
          </button>
        </div>

        <div className="space-y-5">
          {team.staff.map((member, idx) => (
            <div key={member.id} className="space-y-4 border border-white/12 bg-[#111111] p-5">
              <div className="flex items-center justify-between">
                <p className="font-display text-2xl font-bold text-white">{member.name}</p>
                <button
                  type="button"
                  onClick={() =>
                    updateTeam({ staff: team.staff.filter((s) => s.id !== member.id) })
                  }
                  className="inline-flex items-center gap-1.5 border border-red-500/40 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Eliminar</span>
                </button>
              </div>
              <label className="block">
                <span className="mb-1 block text-[11px] font-mono text-neutral-400">NOM</span>
                <input
                  type="text"
                  value={member.name}
                  onChange={(e) => {
                    const next = [...team.staff];
                    next[idx] = { ...member, name: e.target.value };
                    updateTeam({ staff: next });
                  }}
                  className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
                />
              </label>
              <BilingualField
                label="Càrrec"
                value={member.role}
                onChange={(role) => {
                  const next = [...team.staff];
                  next[idx] = { ...member, role };
                  updateTeam({ staff: next });
                }}
              />
              <PhotoSlotEditor
                title={`Fotografia de ${member.name}`}
                photo={member.photo}
                compact
                onChange={(photo) => {
                  const next = [...team.staff];
                  next[idx] = { ...member, photo };
                  updateTeam({ staff: next });
                }}
                onOpenLibrary={onOpenLibrary}
                onUploaded={onUploaded}
                category="equip"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ================= 4. PALMARÈS ================= */
export const PalmaresSectionEditor: React.FC<SectionEditorProps> = ({
  draft,
  onChange,
  onOpenLibrary,
  onUploaded,
}) => {
  const { palmaresPage } = draft;
  const updatePalmares = (patch: Partial<SiteContent['palmaresPage']>) =>
    onChange({ ...draft, palmaresPage: { ...palmaresPage, ...patch } });

  const addMilestone = () => {
    const item: Milestone = {
      id: `ms-${Date.now()}`,
      season: 'AAAA/AAAA',
      type: 'title',
      title: { ca: 'NOU TÍTOL O ASCENS', es: 'NUEVO TÍTULO O ASCENSO' },
      description: {
        ca: 'Descripció de la temporada i del moment històric.',
        es: 'Descripción de la temporada y del momento histórico.',
      },
      mainPhoto: {
        id: `ms-photo-${Date.now()}`,
        url: '',
        focalX: 50,
        focalY: 50,
        caption: { ca: 'Fotografia principal', es: 'Fotografía principal' },
        slotLabel: { ca: 'MOMENT DESTACAT', es: 'MOMENTO DESTACADO' },
        isProvisional: true,
        aspect: 'landscape',
      },
      gallery: [],
    };
    updatePalmares({ milestones: [...palmaresPage.milestones, item] });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-4xl font-extrabold uppercase text-white">Palmarès</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Gestiona la portada de la sala de trofeus, xifres, títols, ascensos i categories.
        </p>
      </div>

      <PhotoSlotEditor
        title="Portada Palmarès (Fotografia de celebració)"
        photo={palmaresPage.heroPhoto}
        onChange={(heroPhoto) => updatePalmares({ heroPhoto })}
        onOpenLibrary={onOpenLibrary}
        onUploaded={onUploaded}
        category="palmares"
      />

      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <BilingualField
          label="Títol introducció"
          value={palmaresPage.introTitle}
          onChange={(introTitle) => updatePalmares({ introTitle })}
        />
        <BilingualField
          label="Text introducció"
          value={palmaresPage.introText}
          multiline
          rows={3}
          onChange={(introText) => updatePalmares({ introText })}
        />
      </div>

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-3xl font-extrabold uppercase text-[#FFD600]">
            Moments Destacats ({palmaresPage.milestones.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                updatePalmares({
                  milestones: sortMilestonesChronologically(palmaresPage.milestones),
                })
              }
              className="border border-white/25 px-3 py-2 text-xs font-mono uppercase text-white hover:border-[#FFD600] hover:text-[#FFD600]"
            >
              Ordenar cronològicament
            </button>
            <button
              type="button"
              onClick={addMilestone}
              className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase text-black hover:bg-white"
            >
              <Plus className="h-4 w-4" />
              <span>Afegir títol / ascens / temporada</span>
            </button>
          </div>
        </div>

        {palmaresPage.milestones.map((ms, idx) => (
          <div key={ms.id} className="space-y-5 border border-white/15 bg-[#111111] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-2xl font-bold text-[#FFD600]">
                {ms.season} · {ms.title.ca}
              </p>
              <button
                type="button"
                onClick={() =>
                  updatePalmares({
                    milestones: palmaresPage.milestones.filter((m) => m.id !== ms.id),
                  })
                }
                className="inline-flex items-center gap-1 border border-red-500/40 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-mono text-neutral-400">TEMPORADA</span>
                <input
                  type="text"
                  value={ms.season}
                  onChange={(e) => {
                    const next = [...palmaresPage.milestones];
                    next[idx] = { ...ms, season: e.target.value };
                    updatePalmares({ milestones: next });
                  }}
                  className="w-full border border-white/15 bg-black px-3 py-2 font-mono text-sm text-white"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-mono text-neutral-400">TIPUS</span>
                <select
                  value={ms.type}
                  onChange={(e) => {
                    const next = [...palmaresPage.milestones];
                    next[idx] = { ...ms, type: e.target.value as MilestoneType };
                    updatePalmares({ milestones: next });
                  }}
                  className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
                >
                  <option value="title">Títol de Lliga</option>
                  <option value="promotion">Ascens</option>
                  <option value="category">Categoria esportiva</option>
                </select>
              </label>
            </div>

            <BilingualField
              label="Nom de l’esdeveniment"
              value={ms.title}
              onChange={(title) => {
                const next = [...palmaresPage.milestones];
                next[idx] = { ...ms, title };
                updatePalmares({ milestones: next });
              }}
            />
            <BilingualField
              label="Descripció"
              value={ms.description}
              multiline
              rows={2}
              onChange={(description) => {
                const next = [...palmaresPage.milestones];
                next[idx] = { ...ms, description };
                updatePalmares({ milestones: next });
              }}
            />

            <PhotoSlotEditor
              title="Fotografia principal de gran format"
              photo={ms.mainPhoto}
              onChange={(mainPhoto) => {
                const next = [...palmaresPage.milestones];
                next[idx] = { ...ms, mainPhoto };
                updatePalmares({ milestones: next });
              }}
              onOpenLibrary={onOpenLibrary}
              onUploaded={onUploaded}
              category="palmares"
            />

            <GalleryManager
              title={`Galeria addicional (${ms.season})`}
              photos={ms.gallery}
              onChange={(gallery) => {
                const next = [...palmaresPage.milestones];
                next[idx] = { ...ms, gallery };
                updatePalmares({ milestones: next });
              }}
              onOpenLibrary={onOpenLibrary}
              onUploaded={onUploaded}
              category="palmares"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ================= 5. HISTÒRIA ================= */
export const HistoriaSectionEditor: React.FC<SectionEditorProps> = ({
  draft,
  onChange,
  onOpenLibrary,
  onUploaded,
}) => {
  const { historiaPage } = draft;
  const updateHistoria = (patch: Partial<SiteContent['historiaPage']>) =>
    onChange({ ...draft, historiaPage: { ...historiaPage, ...patch } });

  const addEntry = () => {
    const newEntry: TimelineEntry = {
      id: `hist-${Date.now()}`,
      eraId: historiaPage.eras[0]?.id || 'era-origens',
      yearLabel: '20XX',
      title: { ca: 'Nou esdeveniment històric', es: 'Nuevo acontecimiento histórico' },
      description: {
        ca: 'Descripció de l’esdeveniment.',
        es: 'Descripción del acontecimiento.',
      },
      isPending: false,
      photo: {
        id: `hist-photo-${Date.now()}`,
        url: '',
        focalX: 50,
        focalY: 50,
        caption: { ca: 'Fotografia històrica', es: 'Fotografía histórica' },
        slotLabel: { ca: 'ARXIU HISTÒRIC', es: 'ARCHIVO HISTÓRICO' },
        isProvisional: true,
        aspect: 'landscape',
      },
    };
    updateHistoria({ entries: [...historiaPage.entries, newEntry] });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-4xl font-extrabold uppercase text-white">Història</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Portada combinada, orígens del 2004, línia cronològica i frases destacades.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <PhotoSlotEditor
          title="Portada — Fotografia antiga (2004)"
          photo={historiaPage.heroArchivePhoto}
          compact
          onChange={(heroArchivePhoto) => updateHistoria({ heroArchivePhoto })}
          onOpenLibrary={onOpenLibrary}
          onUploaded={onUploaded}
          category="historia"
        />
        <PhotoSlotEditor
          title="Portada — Fotografia actual"
          photo={historiaPage.heroCurrentPhoto}
          compact
          onChange={(heroCurrentPhoto) => updateHistoria({ heroCurrentPhoto })}
          onOpenLibrary={onOpenLibrary}
          onUploaded={onUploaded}
          category="historia"
        />
      </div>

      <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
        <BilingualField
          label="Títol Orígens"
          value={historiaPage.originsHeading}
          onChange={(originsHeading) => updateHistoria({ originsHeading })}
        />
        <BilingualField
          label="Text Orígens"
          value={historiaPage.originsText}
          multiline
          rows={3}
          onChange={(originsText) => updateHistoria({ originsText })}
        />
      </div>

      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-3xl font-extrabold uppercase text-[#FFD600]">
            Esdeveniments de la Línia Cronològica ({historiaPage.entries.length})
          </h3>
          <button
            type="button"
            onClick={addEntry}
            className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase text-black hover:bg-white"
          >
            <Plus className="h-4 w-4" />
            <span>Afegir esdeveniment històric</span>
          </button>
        </div>

        {historiaPage.entries.map((entry, idx) => (
          <div key={entry.id} className="space-y-4 border border-white/15 bg-[#111111] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-2xl font-bold text-white">
                {entry.yearLabel} · {entry.title.ca}
              </p>
              <button
                type="button"
                onClick={() =>
                  updateHistoria({
                    entries: historiaPage.entries.filter((e) => e.id !== entry.id),
                  })
                }
                className="inline-flex items-center gap-1 border border-red-500/40 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Eliminar</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-mono text-neutral-400">ETAPA</span>
                <select
                  value={entry.eraId}
                  onChange={(e) => {
                    const next = [...historiaPage.entries];
                    next[idx] = { ...entry, eraId: e.target.value };
                    updateHistoria({ entries: next });
                  }}
                  className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white"
                >
                  {historiaPage.eras.map((era) => (
                    <option key={era.id} value={era.id}>
                      {era.index}. {era.title.ca}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-mono text-neutral-400">
                  ANY / TEMPORADA
                </span>
                <input
                  type="text"
                  value={entry.yearLabel}
                  onChange={(e) => {
                    const next = [...historiaPage.entries];
                    next[idx] = { ...entry, yearLabel: e.target.value, isPending: false };
                    updateHistoria({ entries: next });
                  }}
                  className="w-full border border-white/15 bg-black px-3 py-2 font-mono text-sm text-white"
                />
              </label>
            </div>

            <BilingualField
              label="Títol de l’esdeveniment"
              value={entry.title}
              onChange={(title) => {
                const next = [...historiaPage.entries];
                next[idx] = { ...entry, title, isPending: false };
                updateHistoria({ entries: next });
              }}
            />

            <BilingualField
              label="Descripció"
              value={entry.description}
              multiline
              rows={3}
              onChange={(description) => {
                const next = [...historiaPage.entries];
                next[idx] = { ...entry, description, isPending: false };
                updateHistoria({ entries: next });
              }}
            />

            <PhotoSlotEditor
              title={`Fotografia de ${entry.yearLabel}`}
              photo={entry.photo}
              onChange={(photo) => {
                const next = [...historiaPage.entries];
                next[idx] = { ...entry, photo };
                updateHistoria({ entries: next });
              }}
              onOpenLibrary={onOpenLibrary}
              onUploaded={onUploaded}
              category="historia"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
