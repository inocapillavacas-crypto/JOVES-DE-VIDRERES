import React, { useMemo, useRef, useState } from 'react';
import { Check, Search, Trash2, Upload, X } from 'lucide-react';
import type { MediaAsset } from '../../shared/types';
import { deleteMediaAsset, updateMediaMetadata, uploadMediaFiles } from '../../services/api';

interface MediaLibraryViewProps {
  items: MediaAsset[];
  onRefresh: () => Promise<void>;
  onSelect?: (asset: MediaAsset) => void;
  onCloseModal?: () => void;
}

export const MediaLibraryView: React.FC<MediaLibraryViewProps> = ({
  items,
  onRefresh,
  onSelect,
  onCloseModal,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [uploadCategory, setUploadCategory] = useState('club');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAltCa, setEditAltCa] = useState('');
  const [editAltEs, setEditAltEs] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const catMatch = category === 'all' || item.category === category;
      const textMatch =
        !q ||
        item.originalName.toLowerCase().includes(q) ||
        item.altCa.toLowerCase().includes(q) ||
        item.altEs.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [items, search, category]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) return;
    setUploading(true);
    setError(null);
    try {
      await uploadMediaFiles(files, uploadCategory);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error pujant fitxers');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await deleteMediaAsset(id);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error eliminant imatge');
    }
  };

  const handleSaveMeta = async (asset: MediaAsset) => {
    try {
      await updateMediaMetadata(asset.id, {
        altCa: editAltCa,
        altEs: editAltEs,
        category: asset.category,
      });
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desant metadades');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-4">
        <div>
          <h3 className="font-display text-3xl font-extrabold uppercase text-white">
            Biblioteca Multimèdia
          </h3>
          <p className="text-xs text-neutral-400">
            Puja fotografies des d’ordinador o mòbil (optimització automàtica WebP/JPEG). Total:{' '}
            <span className="text-[#FFD600] tabular-nums">{items.length}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Carpeta de pujada"
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            className="border border-white/15 bg-black px-3 py-2 text-xs text-white"
          >
            <option value="club">Club</option>
            <option value="equip">Equip</option>
            <option value="palmares">Palmarès</option>
            <option value="historia">Història</option>
            <option value="vidreres">Vidreres</option>
            <option value="patrocinadors">Patrocinadors</option>
          </select>

          <input
            ref={fileRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black hover:bg-white transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span>{uploading ? 'Subiendo...' : 'Añadir fotografías'}</span>
          </button>

          {onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Tancar biblioteca"
              className="border border-white/20 p-2 text-white hover:border-[#FFD600]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-neutral-500" />
          <input
            type="text"
            placeholder="Cercar per nom o descripció..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-white/15 bg-black py-2 pr-3 pl-9 text-xs text-white focus:border-[#FFD600] focus:outline-none"
          />
        </div>
        <select
          aria-label="Filtrar per secció"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-white/15 bg-black px-3 py-2 text-xs text-white"
        >
          <option value="all">Totes les seccions</option>
          <option value="club">Club</option>
          <option value="equip">Equip</option>
          <option value="palmares">Palmarès</option>
          <option value="historia">Història</option>
          <option value="vidreres">Vidreres</option>
          <option value="patrocinadors">Patrocinadors</option>
          <option value="general">General</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-white/20 p-12 text-center">
          <p className="text-sm text-neutral-300">
            Encara no hi ha fotografies pujades en aquesta vista.
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            Fes clic a “Pujar fotos” per afegir una o diverses fotografies del club al servidor.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => {
            const isEditing = editingId === asset.id;
            return (
              <div
                key={asset.id}
                className="flex flex-col border border-white/12 bg-black overflow-hidden"
              >
                <div className="aspect-[16/10] w-full bg-[#121212] overflow-hidden">
                  <img
                    src={asset.url}
                    alt={asset.altCa || asset.originalName}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-3.5 space-y-3">
                  <div>
                    <p className="truncate text-xs font-semibold text-white">
                      {asset.originalName}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-neutral-500 tabular-nums">
                      {asset.category} · {(asset.sizeBytes / 1024).toFixed(0)} KB
                    </p>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editAltCa}
                        onChange={(e) => setEditAltCa(e.target.value)}
                        placeholder="Text alternatiu CA"
                        className="w-full border border-white/15 bg-[#111111] px-2 py-1 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={editAltEs}
                        onChange={(e) => setEditAltEs(e.target.value)}
                        placeholder="Texto alternativo ES"
                        className="w-full border border-white/15 bg-[#111111] px-2 py-1 text-xs text-white"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveMeta(asset)}
                          className="bg-[#FFD600] px-2.5 py-1 text-xs font-semibold text-black"
                        >
                          Desar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="border border-white/20 px-2.5 py-1 text-xs text-neutral-300"
                        >
                          Cancel·lar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      {onSelect ? (
                        <button
                          type="button"
                          onClick={() => onSelect(asset)}
                          className="inline-flex items-center gap-1.5 bg-[#FFD600] px-3 py-1.5 text-xs font-bold text-black hover:bg-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Seleccionar</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(asset.id);
                            setEditAltCa(asset.altCa);
                            setEditAltEs(asset.altEs);
                          }}
                          className="border border-white/20 px-2.5 py-1 text-xs text-neutral-200 hover:border-[#FFD600]"
                        >
                          Editar text
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(asset.id)}
                        aria-label={`Eliminar ${asset.originalName}`}
                        className="border border-red-500/40 p-1.5 text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
