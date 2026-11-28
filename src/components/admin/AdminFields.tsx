import React, { useContext, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Crop,
  GripVertical,
  Image as ImageIcon,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { formatFocalPoint, reorderItems, sanitizeSafeUrl } from '../../shared/cmsLogic';
import type { LocalizedText, MediaAsset, PhotoSlot } from '../../shared/types';
import { uploadMediaFiles } from '../../services/api';
import { PhotoEditorModal, type PhotoEditorSaveResult } from './PhotoEditorModal';

const ACCEPTED_IMAGE_FILES = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';

/**
 * Allows PhotoSlotEditor and GalleryManager inside any section tab to trigger
 * immediate SQLite persistence & publishing when the admin saves a photograph.
 */
export const AdminAutoPersistContext = React.createContext<
  ((publishImmediately: boolean) => void) | null
>(null);

interface BilingualFieldProps {
  label: string;
  value: LocalizedText;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
}

export const BilingualField: React.FC<BilingualFieldProps> = ({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
}) => {
  return (
    <div className="space-y-2">
      <p className="text-xs font-mono uppercase tracking-wider text-neutral-400">{label}</p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-[11px] font-mono text-[#FFD600]">CATALÀ (CA)</span>
          {multiline ? (
            <textarea
              rows={rows}
              value={value.ca}
              onChange={(e) => onChange({ ...value, ca: e.target.value })}
              className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
            />
          ) : (
            <input
              type="text"
              value={value.ca}
              onChange={(e) => onChange({ ...value, ca: e.target.value })}
              className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
            />
          )}
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-mono text-neutral-400">CASTELLANO (ES)</span>
          {multiline ? (
            <textarea
              rows={rows}
              value={value.es}
              onChange={(e) => onChange({ ...value, es: e.target.value })}
              className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
            />
          ) : (
            <input
              type="text"
              value={value.es}
              onChange={(e) => onChange({ ...value, es: e.target.value })}
              className="w-full border border-white/15 bg-black px-3 py-2 text-sm text-white focus:border-[#FFD600] focus:outline-none"
            />
          )}
        </label>
      </div>
    </div>
  );
};

interface PhotoSlotEditorProps {
  title: string;
  photo: PhotoSlot;
  onChange: (next: PhotoSlot, options?: { publishImmediately?: boolean }) => void;
  onOpenLibrary: (onPick: (asset: MediaAsset) => void) => void;
  onUploaded?: (assets: MediaAsset[]) => void;
  category?: string;
  compact?: boolean;
}

export const PhotoSlotEditor: React.FC<PhotoSlotEditorProps> = ({
  title,
  photo,
  onChange,
  onOpenLibrary,
  onUploaded,
  category = 'general',
  compact = false,
}) => {
  const requestAutoPersist = useContext(AdminAutoPersistContext);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorInitialUrl, setEditorInitialUrl] = useState('');
  const safeUrl = sanitizeSafeUrl(photo.url);

  const openNewUploadEditor = () => {
    setEditorInitialUrl('');
    setEditorOpen(true);
  };

  const openCropCurrentEditor = () => {
    setEditorInitialUrl(safeUrl);
    setEditorOpen(true);
  };

  const handleEditorSave = (result: PhotoEditorSaveResult) => {
    if (result.uploadedAsset) {
      onUploaded?.([result.uploadedAsset]);
    }
    requestAutoPersist?.(result.publishImmediately);
    onChange(
      {
        ...photo,
        url: result.url,
        focalX: result.focalX,
        focalY: result.focalY,
        zoom: result.zoom,
        grayscale: result.grayscale,
        isProvisional: false,
      },
      { publishImmediately: result.publishImmediately }
    );
  };

  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!safeUrl) {
      openNewUploadEditor();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    onChange({
      ...photo,
      focalX: Math.max(0, Math.min(100, x)),
      focalY: Math.max(0, Math.min(100, y)),
    });
  };

  return (
    <div className="border border-white/12 bg-[#111111] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-white">{title}</p>
          <p className="text-[11px] text-neutral-500">
            {safeUrl && !photo.isProvisional
              ? 'Fotografia oficial del club'
              : 'Espai preparat per pujar fotografia (JPG, JPEG, PNG, WEBP)'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openNewUploadEditor}
            className="inline-flex items-center gap-1.5 bg-[#FFD600] px-3 py-1.5 text-xs font-bold text-black hover:bg-white transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{safeUrl ? 'Cambiar fotografía' : 'Añadir fotografía'}</span>
          </button>

          {safeUrl && (
            <button
              type="button"
              onClick={openCropCurrentEditor}
              className="inline-flex items-center gap-1.5 border border-[#FFD600]/50 px-3 py-1.5 text-xs font-semibold text-[#FFD600] hover:bg-[#FFD600] hover:text-black transition-colors"
            >
              <Crop className="h-3.5 w-3.5" />
              <span>Recortar / Encuadrar</span>
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              onOpenLibrary((asset) => {
                setEditorInitialUrl(asset.url);
                setEditorOpen(true);
              })
            }
            className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-xs text-white hover:border-[#FFD600] hover:text-[#FFD600] transition-colors"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Biblioteca</span>
          </button>

          {safeUrl && (
            <button
              type="button"
              onClick={() => onChange({ ...photo, url: '', isProvisional: true })}
              aria-label={`Eliminar fotografía de ${title}`}
              className="inline-flex items-center gap-1 border border-red-500/40 px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-4 ${compact ? '' : 'md:grid-cols-12'}`}>
        {/* Interactive Focal Point Preview */}
        <div className={compact ? '' : 'md:col-span-5'}>
          <div
            onClick={handlePreviewClick}
            title={
              safeUrl
                ? 'Haz clic para ajustar el punto de enfoque o pulsa Recortar / Encuadrar'
                : 'Haz clic para añadir una fotografía'
            }
            className="relative aspect-[16/10] w-full overflow-hidden border border-white/15 bg-black cursor-crosshair"
          >
            {safeUrl ? (
              <>
                <img
                  src={safeUrl}
                  alt={photo.caption.ca || title}
                  style={{
                    objectPosition: formatFocalPoint(photo.focalX, photo.focalY),
                    transformOrigin: formatFocalPoint(photo.focalX, photo.focalY),
                    transform: photo.zoom && photo.zoom > 1 ? `scale(${photo.zoom})` : undefined,
                  }}
                  className={`h-full w-full object-cover ${photo.grayscale ? 'grayscale contrast-125' : ''}`}
                />
                <span
                  aria-hidden="true"
                  style={{ left: `${photo.focalX}%`, top: `${photo.focalY}%` }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full border-2 border-[#FFD600] bg-black/50"
                />
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-xs text-neutral-500">
                <ImageIcon className="mb-2 h-6 w-6 text-neutral-600" />
                <span>Pulsa “Añadir fotografía” para subir una imagen</span>
              </div>
            )}
          </div>
          {safeUrl && (
            <div className="mt-2 grid grid-cols-2 gap-3 text-[11px] font-mono text-neutral-400">
              <label className="flex flex-col gap-1">
                <span>Posición X: {photo.focalX}%</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={photo.focalX}
                  onChange={(e) => onChange({ ...photo, focalX: Number(e.target.value) })}
                  className="accent-[#FFD600]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span>Posición Y: {photo.focalY}%</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={photo.focalY}
                  onChange={(e) => onChange({ ...photo, focalY: Number(e.target.value) })}
                  className="accent-[#FFD600]"
                />
              </label>
            </div>
          )}
        </div>

        {/* Caption & Options */}
        <div className={`${compact ? '' : 'md:col-span-7'} space-y-3`}>
          <BilingualField
            label="Peu de foto / Descripción"
            value={photo.caption}
            onChange={(caption) => onChange({ ...photo, caption })}
          />
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-neutral-300">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(photo.grayscale)}
                onChange={(e) => onChange({ ...photo, grayscale: e.target.checked })}
                className="accent-[#FFD600]"
              />
              <span>Blanco y negro</span>
            </label>
          </div>
        </div>
      </div>

      <PhotoEditorModal
        open={editorOpen}
        title={title}
        category={category}
        initialUrl={editorInitialUrl}
        initialGrayscale={Boolean(photo.grayscale)}
        aspectHint={photo.aspect || 'landscape'}
        onClose={() => setEditorOpen(false)}
        onOpenLibrary={onOpenLibrary}
        onSave={handleEditorSave}
      />
    </div>
  );
};

interface GalleryManagerProps {
  title: string;
  photos: PhotoSlot[];
  onChange: (next: PhotoSlot[], options?: { publishImmediately?: boolean }) => void;
  onOpenLibrary: (onPick: (asset: MediaAsset) => void) => void;
  onUploaded?: (assets: MediaAsset[]) => void;
  category?: string;
  showCategorySelect?: boolean;
}

const GALLERY_CAT_OPTIONS = [
  { id: 'partits', label: 'Partits' },
  { id: 'celebracions', label: 'Celebracions' },
  { id: 'entrenaments', label: 'Entrenaments' },
  { id: 'aficio', label: 'Afició' },
  { id: 'vestidor', label: 'Vestidor' },
  { id: 'historiques', label: 'Històriques' },
  { id: 'amics', label: 'Amics' },
];

export const GalleryManager: React.FC<GalleryManagerProps> = ({
  title,
  photos,
  onChange,
  onOpenLibrary,
  onUploaded,
  category = 'galeria',
  showCategorySelect = false,
}) => {
  const requestAutoPersist = useContext(AdminAutoPersistContext);
  const multiRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editorTarget, setEditorTarget] = useState<
    | { mode: 'add' }
    | { mode: 'replace'; index: number; photo: PhotoSlot }
    | null
  >(null);

  const handleMultiUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) return;
    setUploading(true);
    setError(null);
    try {
      const created = await uploadMediaFiles(files, category);
      onUploaded?.(created);
      const added: PhotoSlot[] = created.map((asset) => ({
        id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url: asset.url,
        focalX: 50,
        focalY: 50,
        zoom: 1,
        caption: { ca: '', es: '' },
        slotLabel: { ca: asset.altCa.toUpperCase(), es: asset.altEs.toUpperCase() },
        isProvisional: false,
        aspect: 'landscape',
        category: 'partits',
      }));
      requestAutoPersist?.(true);
      onChange([...photos, ...added], { publishImmediately: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error subiendo fotografías');
    } finally {
      setUploading(false);
      if (multiRef.current) multiRef.current.value = '';
    }
  };

  const handleAddFromLibrary = () => {
    onOpenLibrary((asset) => {
      const added: PhotoSlot = {
        id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url: asset.url,
        focalX: 50,
        focalY: 50,
        zoom: 1,
        caption: { ca: '', es: '' },
        slotLabel: { ca: asset.altCa.toUpperCase(), es: asset.altEs.toUpperCase() },
        isProvisional: false,
        aspect: 'landscape',
        category: 'partits',
      };
      requestAutoPersist?.(true);
      onChange([...photos, added], { publishImmediately: true });
    });
  };

  const handleEditorSave = (result: PhotoEditorSaveResult) => {
    if (result.uploadedAsset) {
      onUploaded?.([result.uploadedAsset]);
    }
    if (!editorTarget) return;
    requestAutoPersist?.(result.publishImmediately);

    if (editorTarget.mode === 'add') {
      const added: PhotoSlot = {
        id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url: result.url,
        focalX: result.focalX,
        focalY: result.focalY,
        zoom: result.zoom,
        grayscale: result.grayscale,
        caption: { ca: '', es: '' },
        slotLabel: { ca: 'GALERIA', es: 'GALERÍA' },
        isProvisional: false,
        aspect: result.aspect || 'landscape',
        category: 'partits',
      };
      onChange([...photos, added], { publishImmediately: result.publishImmediately });
    } else {
      const next = [...photos];
      next[editorTarget.index] = {
        ...editorTarget.photo,
        url: result.url,
        focalX: result.focalX,
        focalY: result.focalY,
        zoom: result.zoom,
        grayscale: result.grayscale,
        aspect: result.aspect || editorTarget.photo.aspect || 'landscape',
        isProvisional: false,
      };
      onChange(next, { publishImmediately: result.publishImmediately });
    }
  };

  return (
    <div className="space-y-4 border border-white/12 bg-[#111111] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-display text-2xl font-bold uppercase text-white">{title}</h4>
          <p className="text-xs text-neutral-400">
            Añade fotografías con recorte y vista previa o sube varias JPG/PNG/WEBP a la vez. Arrastra para reordenar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={multiRef}
            type="file"
            multiple
            accept={ACCEPTED_IMAGE_FILES}
            onChange={handleMultiUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => setEditorTarget({ mode: 'add' })}
            className="inline-flex items-center gap-1.5 bg-[#FFD600] px-3.5 py-2 text-xs font-bold text-black hover:bg-white transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Añadir fotografía</span>
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => multiRef.current?.click()}
            className="inline-flex items-center gap-1.5 border border-[#FFD600]/50 px-3.5 py-2 text-xs font-semibold text-[#FFD600] hover:bg-[#FFD600] hover:text-black transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? 'Subiendo...' : 'Subir varias fotos'}</span>
          </button>
          <button
            type="button"
            onClick={handleAddFromLibrary}
            className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 text-xs text-white hover:border-[#FFD600] hover:text-[#FFD600]"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Biblioteca</span>
          </button>
        </div>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="space-y-3">
        {photos.map((photo, index) => {
          const safeUrl = sanitizeSafeUrl(photo.url);
          return (
            <div
              key={photo.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== index) {
                  onChange(reorderItems(photos, dragIndex, index));
                }
                setDragIndex(null);
              }}
              className="grid grid-cols-1 gap-4 border border-white/10 bg-black p-3.5 md:grid-cols-12 md:items-center"
            >
              {/* Drag & Order Controls */}
              <div className="flex items-center gap-2 md:col-span-3">
                <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-neutral-500" />
                <div className="h-16 w-24 shrink-0 overflow-hidden border border-white/15 bg-[#121212]">
                  {safeUrl ? (
                    <img
                      src={safeUrl}
                      alt={photo.caption.ca || `Foto ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] font-mono text-neutral-500">
                      VACÍO
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onChange(reorderItems(photos, index, index - 1))}
                    aria-label="Mover arriba"
                    className="border border-white/15 p-1 text-neutral-300 hover:border-[#FFD600] hover:text-[#FFD600] disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === photos.length - 1}
                    onClick={() => onChange(reorderItems(photos, index, index + 1))}
                    aria-label="Mover abajo"
                    className="border border-white/15 p-1 text-neutral-300 hover:border-[#FFD600] hover:text-[#FFD600] disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Captions & Metadata */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:col-span-6">
                <input
                  type="text"
                  placeholder="Peu de foto (CA)"
                  value={photo.caption.ca}
                  onChange={(e) => {
                    const next = [...photos];
                    next[index] = {
                      ...photo,
                      caption: { ...photo.caption, ca: e.target.value },
                    };
                    onChange(next);
                  }}
                  className="border border-white/15 bg-[#111111] px-2.5 py-1.5 text-xs text-white focus:border-[#FFD600] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Pie de foto (ES)"
                  value={photo.caption.es}
                  onChange={(e) => {
                    const next = [...photos];
                    next[index] = {
                      ...photo,
                      caption: { ...photo.caption, es: e.target.value },
                    };
                    onChange(next);
                  }}
                  className="border border-white/15 bg-[#111111] px-2.5 py-1.5 text-xs text-white focus:border-[#FFD600] focus:outline-none"
                />
                <select
                  aria-label="Formato de imagen"
                  value={photo.aspect || 'landscape'}
                  onChange={(e) => {
                    const next = [...photos];
                    next[index] = {
                      ...photo,
                      aspect: e.target.value as PhotoSlot['aspect'],
                    };
                    onChange(next);
                  }}
                  className="border border-white/15 bg-[#111111] px-2.5 py-1.5 text-xs text-neutral-200"
                >
                  <option value="landscape">Horizontal</option>
                  <option value="portrait">Vertical</option>
                  <option value="square">Cuadrada</option>
                </select>
                {showCategorySelect && (
                  <select
                    aria-label="Categoría de galería"
                    value={photo.category || 'partits'}
                    onChange={(e) => {
                      const next = [...photos];
                      next[index] = { ...photo, category: e.target.value };
                      onChange(next);
                    }}
                    className="border border-white/15 bg-[#111111] px-2.5 py-1.5 text-xs text-neutral-200"
                  >
                    {GALLERY_CAT_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Replace & Delete */}
              <div className="flex items-center justify-end gap-2 md:col-span-3">
                <button
                  type="button"
                  onClick={() => setEditorTarget({ mode: 'replace', index, photo })}
                  className="border border-[#FFD600]/60 px-2.5 py-1.5 text-xs font-semibold text-[#FFD600] hover:bg-[#FFD600] hover:text-black transition-colors"
                >
                  Cambiar fotografía
                </button>
                <button
                  type="button"
                  onClick={() => onChange(photos.filter((_, i) => i !== index))}
                  aria-label={`Eliminar foto ${index + 1}`}
                  className="border border-red-500/40 p-1.5 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <PhotoEditorModal
        open={Boolean(editorTarget)}
        title={
          editorTarget?.mode === 'replace'
            ? `${title} · Foto #${editorTarget.index + 1}`
            : `Añadir fotografía · ${title}`
        }
        category={category}
        initialUrl={editorTarget?.mode === 'replace' ? sanitizeSafeUrl(editorTarget.photo.url) : ''}
        initialGrayscale={editorTarget?.mode === 'replace' ? Boolean(editorTarget.photo.grayscale) : false}
        aspectHint={editorTarget?.mode === 'replace' ? editorTarget.photo.aspect || 'landscape' : 'landscape'}
        onClose={() => setEditorTarget(null)}
        onOpenLibrary={onOpenLibrary}
        onSave={handleEditorSave}
      />
    </div>
  );
};
