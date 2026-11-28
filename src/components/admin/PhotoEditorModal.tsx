import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Crop,
  FolderOpen,
  Monitor,
  Move,
  RotateCcw,
  RotateCw,
  Smartphone,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { MediaAsset, PhotoSlot } from '../../shared/types';
import {
  aspectHintToPreset,
  clampNormalizedPan,
  computeCoverRenderSize,
  computeCropOutputGeometry,
  CROP_ASPECT_OPTIONS,
  type CropAspectPreset,
  getPresetRatio,
  getRotatedDimensions,
  resolveAllowedImageFormat,
} from '../../shared/photoCropLogic';
import { uploadMediaFiles } from '../../services/api';

export interface PhotoEditorSaveResult {
  url: string;
  focalX: number;
  focalY: number;
  zoom: number;
  grayscale: boolean;
  aspect?: PhotoSlot['aspect'];
  publishImmediately: boolean;
  uploadedAsset?: MediaAsset;
}

interface PhotoEditorModalProps {
  open: boolean;
  title: string;
  category: string;
  initialUrl?: string;
  initialGrayscale?: boolean;
  aspectHint?: 'wide' | 'landscape' | 'portrait' | 'square' | 'logo';
  onClose: () => void;
  onOpenLibrary?: (onPick: (asset: MediaAsset) => void) => void;
  onSave: (result: PhotoEditorSaveResult) => Promise<void> | void;
}

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';

async function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No s’ha pogut carregar la imatge seleccionada.'));
    img.src = src;
  });
}

/**
 * Renders the cropped, rotated, zoomed, and positioned image onto an offscreen
 * high-resolution canvas with zero stretching or distortion.
 */
async function renderCroppedBlob(params: {
  sourceUrl: string;
  sourceFile: File | null;
  rotation: number;
  zoom: number;
  panX: number;
  panY: number;
  preset: CropAspectPreset;
}): Promise<{ file: File; mime: string }> {
  const { sourceUrl, sourceFile, rotation, zoom, panX, panY, preset } = params;

  // Prefer createImageBitmap with EXIF orientation for local files
  let sourceDrawable: ImageBitmap | HTMLImageElement;
  let naturalW = 0;
  let naturalH = 0;
  let closeBitmap = false;

  if (sourceFile && typeof createImageBitmap === 'function') {
    try {
      const bm = await createImageBitmap(sourceFile, { imageOrientation: 'from-image' });
      sourceDrawable = bm;
      naturalW = bm.width;
      naturalH = bm.height;
      closeBitmap = true;
    } catch {
      const img = await loadImageElement(sourceUrl);
      sourceDrawable = img;
      naturalW = img.naturalWidth;
      naturalH = img.naturalHeight;
    }
  } else {
    const img = await loadImageElement(sourceUrl);
    sourceDrawable = img;
    naturalW = img.naturalWidth;
    naturalH = img.naturalHeight;
  }

  try {
    const normRot = ((Math.round(rotation) % 360) + 360) % 360;
    const rotDims = getRotatedDimensions(naturalW, naturalH, normRot);

    // Step 1: Paint full rotated source onto intermediate canvas if rotated
    let rotatedCanvas: HTMLCanvasElement | null = null;
    if (normRot !== 0) {
      rotatedCanvas = document.createElement('canvas');
      rotatedCanvas.width = rotDims.width;
      rotatedCanvas.height = rotDims.height;
      const rCtx = rotatedCanvas.getContext('2d');
      if (!rCtx) throw new Error('No s’ha pogut inicialitzar l’editor gràfic.');
      rCtx.translate(rotDims.width / 2, rotDims.height / 2);
      rCtx.rotate((normRot * Math.PI) / 180);
      rCtx.drawImage(sourceDrawable, -naturalW / 2, -naturalH / 2, naturalW, naturalH);
    }

    const targetAspect = getPresetRatio(preset, rotDims.width, rotDims.height);
    const geom = computeCropOutputGeometry({
      imgW: rotDims.width,
      imgH: rotDims.height,
      targetAspect,
      zoom,
      panX,
      panY,
      maxOutputDim: 2200,
    });

    const outCanvas = document.createElement('canvas');
    outCanvas.width = geom.outW;
    outCanvas.height = geom.outH;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) throw new Error('No s’ha pogut processar el recorte.');

    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';

    const drawSource = rotatedCanvas ?? sourceDrawable;
    outCtx.drawImage(
      drawSource,
      geom.sx,
      geom.sy,
      geom.sw,
      geom.sh,
      0,
      0,
      geom.outW,
      geom.outH
    );

    const resolved = sourceFile
      ? resolveAllowedImageFormat(sourceFile.type, sourceFile.name)
      : null;

    // Preserve JPG as high-quality JPEG, PNG as PNG (keeps transparency), WEBP as WEBP
    const outputMime =
      resolved?.mime === 'image/png' || sourceUrl.toLowerCase().endsWith('.png')
        ? 'image/png'
        : resolved?.mime === 'image/webp' || sourceUrl.toLowerCase().endsWith('.webp')
        ? 'image/webp'
        : 'image/jpeg';

    const ext =
      outputMime === 'image/png' ? '.png' : outputMime === 'image/webp' ? '.webp' : '.jpg';

    const blob = await new Promise<Blob | null>((resolve) =>
      outCanvas.toBlob(resolve, outputMime, outputMime === 'image/png' ? undefined : 0.92)
    );
    if (!blob) {
      throw new Error('No s’ha pogut generar la imatge retallada.');
    }

    const baseName = sourceFile
      ? sourceFile.name.replace(/\.[^.]+$/, '')
      : `joves-vidreres-${Date.now()}`;

    const file = new File([blob], `${baseName}${ext}`, { type: outputMime });
    return { file, mime: outputMime };
  } finally {
    if (closeBitmap && 'close' in sourceDrawable) {
      (sourceDrawable as ImageBitmap).close();
    }
  }
}

export const PhotoEditorModal: React.FC<PhotoEditorModalProps> = ({
  open,
  title,
  category,
  initialUrl = '',
  initialGrayscale = false,
  aspectHint = 'landscape',
  onClose,
  onOpenLibrary,
  onSave,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string>(initialUrl);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 520, h: 320 });

  const [preset, setPreset] = useState<CropAspectPreset>(() => aspectHintToPreset(aspectHint));
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0); // -1 .. +1
  const [panY, setPanY] = useState<number>(0); // -1 .. +1
  const [rotation, setRotation] = useState<number>(0);
  const [grayscale, setGrayscale] = useState<boolean>(initialGrayscale);
  const [publishImmediately, setPublishImmediately] = useState<boolean>(true);
  const [previewDevice, setPreviewDevice] = useState<'both' | 'desktop' | 'mobile'>('both');
  const [dragOver, setDragOver] = useState<boolean>(false);

  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Reset modal state whenever opened
  useEffect(() => {
    if (!open) return;
    setSourceFile(null);
    setSourceUrl(initialUrl || '');
    setNaturalDims({ w: 0, h: 0 });
    setPreset(aspectHintToPreset(aspectHint));
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setRotation(0);
    setGrayscale(Boolean(initialGrayscale));
    setPublishImmediately(true);
    setError(null);
    setSaving(false);
  }, [open, initialUrl, aspectHint, initialGrayscale]);

  // Clean up created object URLs on change/unmount
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  // Measure interactive crop frame for exact pointer drag math
  useEffect(() => {
    if (!open || !stageRef.current) return;
    const el = stageRef.current;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ w: rect.width, h: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, preset, sourceUrl]);

  const handleSelectFile = useCallback(
    (file: File | null | undefined) => {
      if (!file) return;
      setError(null);
      const format = resolveAllowedImageFormat(file.type, file.name);
      if (!format) {
        setError('Formato no compatible. Selecciona una fotografía JPG, JPEG, PNG o WEBP.');
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError('La imagen supera el límite de 25 MB. Prueba con un archivo más ligero.');
        return;
      }
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      const nextUrl = URL.createObjectURL(file);
      setObjectUrl(nextUrl);
      setSourceFile(file);
      setSourceUrl(nextUrl);
      setZoom(1);
      setPanX(0);
      setPanY(0);
      setRotation(0);
    },
    [objectUrl]
  );

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    handleSelectFile(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    handleSelectFile(file);
  };

  const rotatedDims = useMemo(
    () => getRotatedDimensions(naturalDims.w || 1600, naturalDims.h || 1000, rotation),
    [naturalDims.w, naturalDims.h, rotation]
  );

  const targetAspect = useMemo(
    () => getPresetRatio(preset, rotatedDims.width, rotatedDims.height),
    [preset, rotatedDims.width, rotatedDims.height]
  );

  const coverMetrics = useMemo(
    () =>
      computeCoverRenderSize(
        rotatedDims.width,
        rotatedDims.height,
        stageSize.w,
        stageSize.h,
        zoom
      ),
    [rotatedDims.width, rotatedDims.height, stageSize.w, stageSize.h, zoom]
  );

  // Pixel offset for interactive stage preview
  const translateX = panX * coverMetrics.maxPanX;
  const translateY = panY * coverMetrics.maxPanY;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sourceUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startPanX: panX,
      startPanY: panY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (coverMetrics.maxPanX > 0.5) {
      setPanX(clampNormalizedPan(drag.startPanX + dx / coverMetrics.maxPanX));
    }
    if (coverMetrics.maxPanY > 0.5) {
      setPanY(clampNormalizedPan(drag.startPanY + dy / coverMetrics.maxPanY));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleReset = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setRotation(0);
    setPreset(aspectHintToPreset(aspectHint));
  };

  const handleSaveClick = async () => {
    if (!sourceUrl) {
      setError('Selecciona primero una fotografía JPG, JPEG, PNG o WEBP.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const isLogoOriginal = aspectHint === 'logo' && zoom === 1 && rotation === 0 && panX === 0 && panY === 0;
      let finalUrl = sourceUrl;
      let uploadedAsset: MediaAsset | undefined;

      if (sourceFile && isLogoOriginal) {
        // Upload logo/crest directly preserving original transparency & dimensions
        const created = await uploadMediaFiles([sourceFile], category, { skipOptimize: true });
        if (!created[0]) throw new Error('Error al guardar la imagen en el servidor.');
        uploadedAsset = created[0];
        finalUrl = created[0].url;
      } else {
        // Render exact high-resolution cropped/rotated/zoomed image and upload permanently to disk
        const { file } = await renderCroppedBlob({
          sourceUrl,
          sourceFile,
          rotation,
          zoom,
          panX,
          panY,
          preset,
        });
        const created = await uploadMediaFiles([file], category, { skipOptimize: true });
        if (!created[0]) throw new Error('Error al guardar la fotografía en el servidor.');
        uploadedAsset = created[0];
        finalUrl = created[0].url;
      }

      const mappedAspect: PhotoSlot['aspect'] =
        preset === 'wide'
          ? 'wide'
          : preset === 'portrait'
          ? 'portrait'
          : preset === 'square'
          ? 'square'
          : 'landscape';

      await onSave({
        url: finalUrl,
        focalX: 50,
        focalY: 50,
        zoom: 1,
        grayscale,
        aspect: mappedAspect,
        publishImmediately,
        uploadedAsset,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar la fotografía. Vuelve a intentarlo.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  // Compute CSS percentage transform for the live Desktop/Mobile preview frames
  const previewPosX = Math.round(((1 - panX) / 2) * 100);
  const previewPosY = Math.round(((1 - panY) / 2) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Editor de fotografía: ${title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-6 backdrop-blur-xs"
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden border border-white/20 bg-[#0D0D0D] text-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/12 px-5 py-4">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#FFD600]">
              EDITOR DE FOTOGRAFÍA · JPG / JPEG / PNG / WEBP
            </p>
            <h3 className="truncate font-display text-2xl sm:text-3xl font-extrabold uppercase text-white">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar editor de fotografía"
            className="border border-white/20 p-2 text-neutral-300 transition-colors hover:border-[#FFD600] hover:text-white disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Hidden File Input (supports desktop + mobile photo roll/camera, especially JPG) */}
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_FILE_TYPES}
            onChange={handleFileInputChange}
            className="hidden"
          />

          {/* Top Action Bar: Choose File / Library */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`mb-5 flex flex-wrap items-center justify-between gap-3 border p-4 transition-colors ${
              dragOver
                ? 'border-[#FFD600] bg-[#FFD600]/10'
                : 'border-white/15 bg-black'
            }`}
          >
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-white">
                {sourceFile
                  ? `Archivo cargado: ${sourceFile.name} (${(sourceFile.size / 1024).toFixed(0)} KB)`
                  : sourceUrl
                  ? 'Edita el encuadre actual o sube una nueva fotografía desde tu dispositivo.'
                  : 'Sube una fotografía desde tu ordenador o móvil (JPG, JPEG, PNG o WEBP).'}
              </p>
              <p className="text-xs text-neutral-400">
                Puedes arrastrar un archivo aquí o pulsar el botón. Máximo 25 MB, sin pérdida de calidad ni deformación.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 bg-[#FFD600] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-white disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                <span>{sourceUrl ? 'Cambiar fotografía' : 'Añadir fotografía'}</span>
              </button>

              {onOpenLibrary && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    onOpenLibrary((asset) => {
                      setSourceFile(null);
                      setSourceUrl(asset.url);
                      setZoom(1);
                      setPanX(0);
                      setPanY(0);
                      setRotation(0);
                      setError(null);
                    })
                  }
                  className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#FFD600] hover:text-[#FFD600]"
                >
                  <FolderOpen className="h-4 w-4" />
                  <span>Elegir de biblioteca</span>
                </button>
              )}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
            >
              {error}
            </div>
          )}

          {!sourceUrl ? (
            /* Empty Upload Dropzone */
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-4 border-2 border-dashed border-white/20 bg-black px-6 py-20 text-center transition-colors hover:border-[#FFD600]"
            >
              <div className="flex h-16 w-16 items-center justify-center border border-[#FFD600]/40 bg-[#FFD600]/10 text-[#FFD600]">
                <Upload className="h-8 w-8" />
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold uppercase text-white">
                  Seleccionar fotografía desde ordenador o móvil
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  Compatible con JPG, JPEG, PNG y WEBP · Ajuste de recorte, zoom y vista previa antes de guardar
                </p>
              </div>
            </button>
          ) : (
            /* Two-Column Interactive Crop Stage + Controls & Live Preview */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Interactive Crop & Drag Canvas */}
              <div className="space-y-4 lg:col-span-7">
                <div className="flex items-center justify-between text-xs text-neutral-400">
                  <span className="inline-flex items-center gap-1.5 font-mono uppercase text-[#FFD600]">
                    <Move className="h-3.5 w-3.5" />
                    Arrastra la fotografía para ajustar el encuadre
                  </span>
                  {naturalDims.w > 0 && (
                    <span className="font-mono tabular-nums">
                      Original: {naturalDims.w}×{naturalDims.h}px
                    </span>
                  )}
                </div>

                {/* Centered Aspect-Locked Interactive Viewport */}
                <div className="flex items-center justify-center border border-white/15 bg-black p-4 min-h-[340px]">
                  <div
                    ref={stageRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    style={{
                      aspectRatio: `${targetAspect}`,
                      width: targetAspect >= 1 ? '100%' : 'auto',
                      height: targetAspect < 1 ? '380px' : 'auto',
                      maxHeight: '420px',
                      maxWidth: '100%',
                    }}
                    className="relative overflow-hidden border-2 border-[#FFD600] bg-[#111111] cursor-grab active:cursor-grabbing select-none touch-none"
                  >
                    <img
                      src={sourceUrl}
                      alt="Ajuste de encuadre"
                      draggable={false}
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        setNaturalDims({ w: img.naturalWidth, h: img.naturalHeight });
                      }}
                      style={{
                        width: `${coverMetrics.drawW}px`,
                        height: `${coverMetrics.drawH}px`,
                        maxWidth: 'none',
                        left: '50%',
                        top: '50%',
                        transform: `translate(-50%, -50%) translate(${translateX}px, ${translateY}px) rotate(${rotation}deg)`,
                      }}
                      className={`pointer-events-none absolute object-contain ${
                        grayscale ? 'grayscale contrast-125' : ''
                      }`}
                    />

                    {/* Subtle Rule-of-Thirds Crop Guide */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
                    >
                      {Array.from({ length: 9 }).map((_, idx) => (
                        <div key={idx} className="border border-white/15" />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Precision Controls: Zoom, Position X/Y, Aspect Ratio, Rotate */}
                <div className="space-y-4 border border-white/12 bg-[#141414] p-4">
                  {/* Zoom / Size */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="uppercase text-neutral-300">Tamaño / Zoom</span>
                      <span className="font-bold text-[#FFD600] tabular-nums">
                        {Math.round(zoom * 100)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Reducir zoom"
                        onClick={() => setZoom((z) => Math.max(1, Number((z - 0.1).toFixed(2))))}
                        className="border border-white/20 p-1.5 text-neutral-300 hover:border-[#FFD600] hover:text-white"
                      >
                        <ZoomOut className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="range"
                        aria-label="Zoom de la fotografía"
                        min={1}
                        max={3}
                        step={0.05}
                        value={zoom}
                        onChange={(e) => setZoom(Number(e.target.value))}
                        className="w-full accent-[#FFD600]"
                      />
                      <button
                        type="button"
                        aria-label="Aumentar zoom"
                        onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
                        className="border border-white/20 p-1.5 text-neutral-300 hover:border-[#FFD600] hover:text-white"
                      >
                        <ZoomIn className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Position X & Y Sliders */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block space-y-1 text-xs font-mono">
                      <span className="flex justify-between text-neutral-400">
                        <span>POSICIÓN HORIZONTAL</span>
                        <span className="tabular-nums">{Math.round((panX + 1) * 50)}%</span>
                      </span>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.02}
                        value={panX}
                        onChange={(e) => setPanX(Number(e.target.value))}
                        className="w-full accent-[#FFD600]"
                      />
                    </label>
                    <label className="block space-y-1 text-xs font-mono">
                      <span className="flex justify-between text-neutral-400">
                        <span>POSICIÓN VERTICAL</span>
                        <span className="tabular-nums">{Math.round((panY + 1) * 50)}%</span>
                      </span>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.02}
                        value={panY}
                        onChange={(e) => setPanY(Number(e.target.value))}
                        className="w-full accent-[#FFD600]"
                      />
                    </label>
                  </div>

                  {/* Crop Aspect Ratio Presets */}
                  <div className="space-y-2">
                    <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-neutral-400">
                      <Crop className="h-3.5 w-3.5 text-[#FFD600]" />
                      <span>Proporción de recorte (sin deformación)</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {CROP_ASPECT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setPreset(opt.id)}
                          className={`border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            preset === opt.id
                              ? 'border-[#FFD600] bg-[#FFD600] text-black'
                              : 'border-white/15 bg-black text-neutral-300 hover:border-white/40 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Rotate, Grayscale & Reset */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRotation((r) => (r + 90) % 360)}
                        className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-xs text-white hover:border-[#FFD600] hover:text-[#FFD600]"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                        <span>Rotar 90°</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleReset}
                        className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-xs text-neutral-300 hover:border-white/40 hover:text-white"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Restablecer</span>
                      </button>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={grayscale}
                        onChange={(e) => setGrayscale(e.target.checked)}
                        className="accent-[#FFD600]"
                      />
                      <span>Blanco y negro</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Right: Live Vista Previa (Desktop & Mobile) BEFORE Saving */}
              <div className="space-y-4 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#FFD600]">
                    Vista previa antes de guardar
                  </p>
                  <div className="inline-flex border border-white/15 bg-black p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('both')}
                      className={`px-2 py-1 ${
                        previewDevice === 'both' ? 'bg-[#FFD600] font-bold text-black' : 'text-neutral-400'
                      }`}
                    >
                      Ambos
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('desktop')}
                      aria-label="Vista previa ordenador"
                      className={`inline-flex items-center gap-1 px-2 py-1 ${
                        previewDevice === 'desktop' ? 'bg-[#FFD600] font-bold text-black' : 'text-neutral-400'
                      }`}
                    >
                      <Monitor className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('mobile')}
                      aria-label="Vista previa móvil"
                      className={`inline-flex items-center gap-1 px-2 py-1 ${
                        previewDevice === 'mobile' ? 'bg-[#FFD600] font-bold text-black' : 'text-neutral-400'
                      }`}
                    >
                      <Smartphone className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4 border border-white/12 bg-black p-4">
                  {/* Desktop Preview */}
                  {(previewDevice === 'both' || previewDevice === 'desktop') && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-400 uppercase">
                        <Monitor className="h-3.5 w-3.5 text-[#FFD600]" />
                        <span>Ordenador / Tablet</span>
                      </div>
                      <div
                        style={{ aspectRatio: `${targetAspect}` }}
                        className="relative w-full max-h-[210px] overflow-hidden border border-white/15 bg-[#111111]"
                      >
                        <img
                          src={sourceUrl}
                          alt="Vista previa ordenador"
                          style={{
                            objectPosition: `${previewPosX}% ${previewPosY}%`,
                            transformOrigin: `${previewPosX}% ${previewPosY}%`,
                            transform: `scale(${zoom}) rotate(${rotation}deg)`,
                          }}
                          className={`h-full w-full object-cover ${
                            grayscale ? 'grayscale contrast-125' : ''
                          }`}
                        />
                      </div>
                    </div>
                  )}

                  {/* Mobile Preview */}
                  {(previewDevice === 'both' || previewDevice === 'mobile') && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-neutral-400 uppercase">
                        <Smartphone className="h-3.5 w-3.5 text-[#FFD600]" />
                        <span>Móvil</span>
                      </div>
                      <div className="mx-auto w-44 border-2 border-white/20 bg-[#0A0A0A] p-2">
                        <div
                          style={{ aspectRatio: `${targetAspect}` }}
                          className="relative w-full overflow-hidden bg-[#111111]"
                        >
                          <img
                            src={sourceUrl}
                            alt="Vista previa móvil"
                            style={{
                              objectPosition: `${previewPosX}% ${previewPosY}%`,
                              transformOrigin: `${previewPosX}% ${previewPosY}%`,
                              transform: `scale(${zoom}) rotate(${rotation}deg)`,
                            }}
                            className={`h-full w-full object-cover ${
                              grayscale ? 'grayscale contrast-125' : ''
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] leading-relaxed text-neutral-400">
                    La imagen se adapta automáticamente a ordenador, tablet y móvil manteniendo la proporción elegida sin estirarse ni perder nitidez.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer: Permanent Save & Publish */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 bg-[#090909] px-5 py-4">
          <label className="inline-flex items-center gap-2 text-xs text-neutral-200 cursor-pointer">
            <input
              type="checkbox"
              checked={publishImmediately}
              onChange={(e) => setPublishImmediately(e.target.checked)}
              className="accent-[#FFD600]"
            />
            <span>Guardar y publicar inmediatamente de forma permanente en la web</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="border border-white/20 px-4 py-2.5 text-xs font-semibold text-neutral-300 hover:text-white disabled:opacity-40"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={saving || !sourceUrl}
              onClick={handleSaveClick}
              className="inline-flex items-center gap-2 bg-[#FFD600] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-white disabled:opacity-40"
            >
              <Check className="h-4 w-4" />
              <span>{saving ? 'Guardando fotografía...' : 'Guardar fotografía'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
