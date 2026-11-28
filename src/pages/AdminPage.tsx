import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  Globe,
  Handshake,
  Heart,
  History,
  Image as ImageIcon,
  Lock,
  LogOut,
  MapPin,
  RotateCcw,
  Save,
  Send,
  Settings,
  Shield,
  SlidersHorizontal,
  Trophy,
  Users,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import type { AuthStatus, MediaAsset, SiteContent } from '../shared/types';
import {
  claimAdminPassword,
  discardAdminDraft,
  fetchAdminState,
  fetchAuthStatus,
  fetchMediaLibrary,
  getAdminToken,
  loginAdmin,
  logoutAdmin,
  publishAdminContent,
  saveAdminDraft,
  verifyAdminSession,
} from '../services/api';
import { ClubCrest } from '../components/ClubCrest';
import { AdminAutoPersistContext } from '../components/admin/AdminFields';
import { CentralImageManager } from '../components/admin/CentralImageManager';
import { MediaLibraryView } from '../components/admin/MediaLibraryView';
import {
  ClubSectionEditor,
  GeneralSectionEditor,
  HistoriaSectionEditor,
  PalmaresSectionEditor,
  TeamSectionEditor,
} from '../components/admin/AdminSectionsPrimary';
import {
  LanguagesSectionEditor,
  SettingsSectionEditor,
  SocisSectionEditor,
  SponsorsSectionEditor,
  VidreresSectionEditor,
} from '../components/admin/AdminSectionsSecondary';

type AdminTab =
  | 'general'
  | 'club'
  | 'equipo'
  | 'palmares'
  | 'historia'
  | 'vidreres'
  | 'socis'
  | 'patrocinadores'
  | 'media'
  | 'idiomas'
  | 'configuracion';

const ADMIN_TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'general', label: 'General', icon: SlidersHorizontal },
  { id: 'club', label: 'Club', icon: Building2 },
  { id: 'equipo', label: 'Equipo', icon: Users },
  { id: 'palmares', label: 'Palmarés', icon: Trophy },
  { id: 'historia', label: 'Historia', icon: History },
  { id: 'vidreres', label: 'Vidreres', icon: MapPin },
  { id: 'socis', label: 'Socis', icon: Heart },
  { id: 'patrocinadores', label: 'Patrocinadores', icon: Handshake },
  { id: 'media', label: 'Gestor de fotografías', icon: ImageIcon },
  { id: 'idiomas', label: 'Idiomas', icon: Globe },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
];

export const AdminPage: React.FC = () => {
  const { content, startPreview, stopPreview, refreshPublished } = useSite();
  const navigate = useNavigate();

  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [authenticated, setAuthenticated] = useState<boolean>(() => Boolean(getAdminToken()));
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('media');
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [hasUnpublished, setHasUnpublished] = useState(false);
  const [dirtyLocal, setDirtyLocal] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaAsset[]>([]);
  const [libraryPickerCb, setLibraryPickerCb] = useState<((asset: MediaAsset) => void) | null>(null);

  const [actionBusy, setActionBusy] = useState(false);
  const pendingAutoPersistRef = useRef<boolean | null>(null);
  const [statusNotice, setStatusNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const showNotice = useCallback((type: 'ok' | 'err', text: string) => {
    setStatusNotice({ type, text });
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadAdminWorkspace = useCallback(async () => {
    try {
      const [state, media] = await Promise.all([fetchAdminState(), fetchMediaLibrary()]);
      setDraft(state.draft);
      setHasUnpublished(state.hasUnpublishedChanges);
      setMediaItems(media);
      setDirtyLocal(false);
    } catch (err) {
      // Session expired or invalid
      setAuthenticated(false);
      setAuthError(err instanceof Error ? err.message : 'Sessió expirada.');
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAuthStatus(), verifyAdminSession()])
      .then(([status, hasSession]) => {
        if (!active) return;
        setAuthStatus(status);
        if (hasSession) {
          setAuthenticated(true);
        }
      })
      .catch(() => {
        if (active) {
          setAuthError('No s’ha pogut connectar amb el servidor d’administració.');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadAdminWorkspace();
    }
  }, [authenticated, loadAdminWorkspace]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('La contrasenya ha de tenir almenys 8 caràcters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Les contrasenyes no coincideixen.');
      return;
    }
    setAuthBusy(true);
    try {
      await claimAdminPassword(password);
      setPassword('');
      setConfirmPassword('');
      setAuthStatus({ configured: true, mode: 'db' });
      setAuthenticated(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'No s’ha pogut crear l’accés.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      await loginAdmin(password);
      setPassword('');
      setAuthenticated(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Accés denegat.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    stopPreview();
    setAuthenticated(false);
    setDraft(null);
  };

  const handlePersistContent = useCallback(
    async (next: SiteContent, publishImmediately: boolean, noticeText?: string) => {
      setDraft(next);
      setActionBusy(true);
      try {
        if (publishImmediately) {
          const res = await publishAdminContent(next);
          setDraft(res.draft);
          setDirtyLocal(false);
          setHasUnpublished(false);
          stopPreview();
          await refreshPublished();
          showNotice(
            'ok',
            noticeText || 'Cambios guardados y publicados permanentemente.'
          );
        } else {
          const res = await saveAdminDraft(next);
          setDraft(res.draft);
          setDirtyLocal(false);
          setHasUnpublished(true);
          showNotice('ok', noticeText || 'Borrador guardado permanentemente.');
        }
      } catch (err) {
        showNotice(
          'err',
          err instanceof Error ? err.message : 'Error al guardar los cambios en el servidor.'
        );
        throw err;
      } finally {
        setActionBusy(false);
      }
    },
    [refreshPublished, showNotice, stopPreview]
  );

  const handleDraftChange = (next: SiteContent) => {
    if (pendingAutoPersistRef.current !== null) {
      const shouldPublish = pendingAutoPersistRef.current;
      pendingAutoPersistRef.current = null;
      void handlePersistContent(
        next,
        shouldPublish,
        shouldPublish
          ? 'Fotografía guardada y publicada de forma permanente.'
          : 'Fotografía guardada en borrador.'
      );
      return;
    }
    setDraft(next);
    setDirtyLocal(true);
    setHasUnpublished(true);
  };

  const handleSaveDraft = async () => {
    if (!draft) return;
    setActionBusy(true);
    try {
      const res = await saveAdminDraft(draft);
      setDraft(res.draft);
      setDirtyLocal(false);
      setHasUnpublished(true);
      showNotice('ok', 'Esborrany desat correctament a la base de dades.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Error en desar l’esborrany.');
    } finally {
      setActionBusy(false);
    }
  };

  const handlePreview = async () => {
    if (!draft) return;
    if (dirtyLocal) {
      try {
        await saveAdminDraft(draft);
        setDirtyLocal(false);
      } catch {
        // Still allow preview of in-memory edits
      }
    }
    startPreview(draft);
    navigate('/');
  };

  const handlePublish = async () => {
    if (!draft) return;
    setActionBusy(true);
    try {
      const res = await publishAdminContent(draft);
      setDraft(res.draft);
      setDirtyLocal(false);
      setHasUnpublished(false);
      stopPreview();
      await refreshPublished();
      showNotice('ok', 'Canvis publicats! Ja són visibles per a tots els visitants.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Error en publicar els canvis.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDiscard = async () => {
    setActionBusy(true);
    try {
      const res = await discardAdminDraft();
      setDraft(res.draft);
      setDirtyLocal(false);
      setHasUnpublished(false);
      stopPreview();
      showNotice('ok', 'Esborrany descartat. S’ha restaurat la versió publicada.');
    } catch (err) {
      showNotice('err', err instanceof Error ? err.message : 'Error descartant esborrany.');
    } finally {
      setActionBusy(false);
    }
  };

  const refreshMedia = useCallback(async () => {
    const items = await fetchMediaLibrary();
    setMediaItems(items);
  }, []);

  const openLibraryPicker = (onPick: (asset: MediaAsset) => void) => {
    setLibraryPickerCb(() => onPick);
  };

  /* ================= AUTH SCREEN ================= */
  if (!authenticated) {
    const isClaimMode = authStatus && !authStatus.configured;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-black px-5 py-16 text-white">
        <div className="w-full max-w-md border border-white/15 bg-[#0D0D0D] p-8 sm:p-10">
          <div className="flex items-center gap-3">
            <ClubCrest crestUrl={content.general.crestUrl} size={46} />
            <div>
              <p className="font-mono text-[11px] tracking-widest text-[#FFD600] uppercase">
                PANELL PRIVAT CMS
              </p>
              <h1 className="font-display text-3xl font-extrabold uppercase text-white">
                Joves de Vidreres CFS
              </h1>
            </div>
          </div>

          {!authStatus ? (
            <p className="mt-8 text-sm text-neutral-400">Verificant estat d’accés...</p>
          ) : isClaimMode ? (
            <form onSubmit={handleClaim} className="mt-8 space-y-5">
              <div className="border border-[#FFD600]/30 bg-black p-4 text-xs leading-relaxed text-neutral-300">
                <p className="font-mono text-[#FFD600] uppercase">
                  CONFIGURACIÓ INICIAL D’ADMINISTRADOR
                </p>
                <p className="mt-1">
                  Encara no s’ha establert cap contrasenya d’administració. Crea la contrasenya segura del club (s’emmagatzemarà xifrada amb scrypt al servidor).
                </p>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-xs font-mono uppercase text-neutral-300">
                  Nova contrasenya d’administrador
                </span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínim 8 caràcters"
                  className="w-full border border-white/20 bg-black px-3.5 py-2.5 text-sm text-white focus:border-[#FFD600] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-mono uppercase text-neutral-300">
                  Confirma la contrasenya
                </span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeteix la contrasenya"
                  className="w-full border border-white/20 bg-black px-3.5 py-2.5 text-sm text-white focus:border-[#FFD600] focus:outline-none"
                />
              </label>

              {authError && <p className="text-xs text-red-400">{authError}</p>}

              <button
                type="submit"
                disabled={authBusy}
                className="flex w-full items-center justify-center gap-2 bg-[#FFD600] px-5 py-3 text-xs font-bold tracking-widest uppercase text-black transition-colors hover:bg-white disabled:opacity-50"
              >
                <Shield className="h-4 w-4" />
                <span>{authBusy ? 'Configurant...' : 'Activar panell d’administració'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-8 space-y-5">
              <p className="text-sm text-neutral-400">
                Introdueix la contrasenya d’administració per editar els continguts i fotografies del club.
              </p>

              <label className="block">
                <span className="mb-1.5 block text-xs font-mono uppercase text-neutral-300">
                  Contrasenya d’administració
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-white/20 bg-black px-3.5 py-2.5 text-sm text-white focus:border-[#FFD600] focus:outline-none"
                />
              </label>

              {authError && <p className="text-xs text-red-400">{authError}</p>}

              <button
                type="submit"
                disabled={authBusy}
                className="flex w-full items-center justify-center gap-2 bg-[#FFD600] px-5 py-3 text-xs font-bold tracking-widest uppercase text-black transition-colors hover:bg-white disabled:opacity-50"
              >
                <Lock className="h-4 w-4" />
                <span>{authBusy ? 'Verificant...' : 'Entrar al panell'}</span>
              </button>
            </form>
          )}

          <div className="mt-8 border-t border-white/10 pt-5 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-mono text-neutral-400 hover:text-[#FFD600]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Tornar a la web pública</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ================= AUTHENTICATED CMS WORKSPACE ================= */
  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      {/* Top CMS Action Bar */}
      <header className="sticky top-0 z-40 border-b border-white/12 bg-black/95 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ClubCrest crestUrl={draft?.general.crestUrl} size={32} />
            <div>
              <p className="font-display text-xl font-extrabold uppercase tracking-wide text-white leading-none">
                Panell d’Administració
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-neutral-400">
                {dirtyLocal
                  ? 'Canvis pendents de desar'
                  : hasUnpublished
                  ? 'Esborrany desat (pendent de publicar)'
                  : 'Web publicada i sincronitzada'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={actionBusy || !draft}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#FFD600] hover:text-[#FFD600] disabled:opacity-40 whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Desar esborrany</span>
            </button>

            <button
              type="button"
              disabled={actionBusy || !draft}
              onClick={handlePreview}
              className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#FFD600] hover:text-[#FFD600] disabled:opacity-40 whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Previsualitzar</span>
            </button>

            {hasUnpublished && (
              <button
                type="button"
                disabled={actionBusy}
                onClick={handleDiscard}
                className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-xs text-neutral-400 hover:text-white whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Descartar</span>
              </button>
            )}

            <button
              type="button"
              disabled={actionBusy || !draft}
              onClick={handlePublish}
              className="inline-flex items-center gap-1.5 bg-[#FFD600] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-white disabled:opacity-40 whitespace-nowrap"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Publicar canvis</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Tancar sessió"
              className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-xs text-neutral-400 hover:border-red-500/50 hover:text-red-400 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sortir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Status Toast */}
      {statusNotice && (
        <div
          role="status"
          className={`border-b px-6 py-2.5 text-xs font-medium ${
            statusNotice.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-200'
              : 'border-red-500/30 bg-red-950/60 text-red-200'
          }`}
        >
          <div className="mx-auto flex max-w-[1440px] items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusNotice.text}</span>
          </div>
        </div>
      )}

      {/* Workspace Body: Left 10-Section Sidebar + Main Editor */}
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:grid-cols-12">
        <aside className="border-b border-white/12 bg-[#090909] p-4 lg:col-span-3 lg:border-r lg:border-b-0 lg:p-6">
          <nav aria-label="Seccions del panell d'administració">
            <ul className="flex flex-row gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
              {ADMIN_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <li key={tab.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FFD600] font-bold text-black'
                          : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-8 hidden border-t border-white/10 pt-5 lg:block">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-mono text-neutral-400 hover:text-[#FFD600]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Veure web pública</span>
            </Link>
          </div>
        </aside>

        <AdminAutoPersistContext.Provider
          value={(publishImmediately) => {
            pendingAutoPersistRef.current = publishImmediately;
          }}
        >
        <main className="p-5 sm:p-8 lg:col-span-9">
          {!draft ? (
            <p className="text-sm text-neutral-400">Carregant continguts del club...</p>
          ) : (
            <>
              {activeTab === 'general' && (
                <GeneralSectionEditor
                  draft={draft}
                  onChange={handleDraftChange}
                  onOpenLibrary={openLibraryPicker}
                  onUploaded={() => refreshMedia()}
                />
              )}
              {activeTab === 'club' && (
                <ClubSectionEditor
                  draft={draft}
                  onChange={handleDraftChange}
                  onOpenLibrary={openLibraryPicker}
                  onUploaded={() => refreshMedia()}
                />
              )}
              {activeTab === 'equipo' && (
                <TeamSectionEditor
                  draft={draft}
                  onChange={handleDraftChange}
                  onOpenLibrary={openLibraryPicker}
                  onUploaded={() => refreshMedia()}
                />
              )}
              {activeTab === 'palmares' && (
                <PalmaresSectionEditor
                  draft={draft}
                  onChange={handleDraftChange}
                  onOpenLibrary={openLibraryPicker}
                  onUploaded={() => refreshMedia()}
                />
              )}
              {activeTab === 'historia' && (
                <HistoriaSectionEditor
                  draft={draft}
                  onChange={handleDraftChange}
                  onOpenLibrary={openLibraryPicker}
                  onUploaded={() => refreshMedia()}
                />
              )}
              {activeTab === 'vidreres' && (
                <VidreresSectionEditor
                  draft={draft}
                  onChange={handleDraftChange}
                  onOpenLibrary={openLibraryPicker}
                  onUploaded={() => refreshMedia()}
                />
              )}
              {activeTab === 'socis' && (
                <SocisSectionEditor
                  draft={draft}
                  onChange={handleDraftChange}
                  onOpenLibrary={openLibraryPicker}
                  onUploaded={() => refreshMedia()}
                />
              )}
              {activeTab === 'patrocinadores' && (
                <SponsorsSectionEditor
                  draft={draft}
                  onChange={handleDraftChange}
                  onOpenLibrary={openLibraryPicker}
                  onUploaded={() => refreshMedia()}
                />
              )}
              {activeTab === 'media' && (
                <CentralImageManager
                  draft={draft}
                  onChange={handleDraftChange}
                  onPersistContent={handlePersistContent}
                  mediaItems={mediaItems}
                  onRefreshMedia={refreshMedia}
                  onOpenLibrary={openLibraryPicker}
                />
              )}
              {activeTab === 'idiomas' && (
                <LanguagesSectionEditor draft={draft} onChange={handleDraftChange} />
              )}
              {activeTab === 'configuracion' && (
                <SettingsSectionEditor
                  draft={draft}
                  onChange={handleDraftChange}
                  authMode={authStatus?.mode ?? 'db'}
                />
              )}
            </>
          )}
        </main>
        </AdminAutoPersistContext.Provider>
      </div>

      {/* Media Picker Modal (elevated above PhotoEditorModal) */}
      {libraryPickerCb && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Seleccionar fotografía de la biblioteca"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[88vh] w-full max-w-5xl overflow-y-auto border border-white/20 bg-[#0D0D0D] p-6">
            <MediaLibraryView
              items={mediaItems}
              onRefresh={refreshMedia}
              onSelect={(asset) => {
                libraryPickerCb(asset);
                setLibraryPickerCb(null);
              }}
              onCloseModal={() => setLibraryPickerCb(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};
