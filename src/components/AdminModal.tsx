import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Download,
  LogIn,
  LogOut,
  MessageCircle,
  RefreshCw,
  Save,
  ShieldCheck,
  X,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from '../firebase';
import { getT } from '../i18n/translations';
import {
  buildWhatsAppLink,
  COMPANY_CONFIG,
  fetchAllRequestsForAdmin,
  saveServiceItem,
  saveZoneItem,
  updateRequestStatusAsAdmin,
} from '../services/bricolageStore';
import {
  Language,
  RequestStatus,
  ServiceItem,
  ServiceRequestRecord,
  ServiceZone,
} from '../types/bricolage';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  services: ServiceItem[];
  zones: ServiceZone[];
  onServicesUpdated: (next: ServiceItem[]) => void;
  onZonesUpdated: (next: ServiceZone[]) => void;
}

type AdminTab = 'requests' | 'services' | 'zones';

export function AdminModal({
  isOpen,
  onClose,
  lang,
  services,
  zones,
  onServicesUpdated,
  onZonesUpdated,
}: AdminModalProps) {
  const t = getT(lang);
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [activeTab, setActiveTab] = useState<AdminTab>('requests');
  const [requests, setRequests] = useState<ServiceRequestRecord[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [editableServices, setEditableServices] = useState<ServiceItem[]>(services);
  const [editableZones, setEditableZones] = useState<ServiceZone[]>(zones);
  const [toast, setToast] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const isAuthorizedAdmin =
    Boolean(user?.emailVerified) && user?.email === BOOTSTRAPPED_ADMIN_EMAIL;

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });
    return unsub;
  }, []);

  useEffect(() => {
    setEditableServices(services);
  }, [services]);

  useEffect(() => {
    setEditableZones(zones);
  }, [zones]);

  const loadRequests = async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingRequests(true);
    try {
      const list = await fetchAllRequestsForAdmin();
      setRequests(list);
      const drafts: Record<string, string> = {};
      list.forEach((r) => {
        drafts[r.id] = r.technicianNote;
      });
      setNoteDrafts(drafts);
    } catch (err) {
      console.error('Failed to load admin requests:', err);
      setToast(
        lang === 'fr'
          ? 'Erreur lors du chargement des demandes.'
          : 'خطأ في تحميل الطلبات.'
      );
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    if (isOpen && isAuthorizedAdmin) {
      void loadRequests();
    }
  }, [isOpen, isAuthorizedAdmin]);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Google sign-in error:', err);
      setAuthError(
        lang === 'fr'
          ? 'Connexion annulée ou bloquée par le navigateur.'
          : 'تم إلغاء تسجيل الدخول.'
      );
    }
  };

  const handleStatusChange = async (
    req: ServiceRequestRecord,
    nextStatus: RequestStatus
  ) => {
    const note = noteDrafts[req.id] ?? req.technicianNote;
    try {
      await updateRequestStatusAsAdmin(req.id, req.trackingCode, nextStatus, note);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === req.id
            ? { ...item, status: nextStatus, technicianNote: note, updatedAtMs: Date.now() }
            : item
        )
      );
      showToast(t.admin.statusUpdated);
    } catch (err) {
      console.error('Failed updating status:', err);
      showToast('Erreur de mise à jour.');
    }
  };

  const handleSaveService = async (item: ServiceItem) => {
    try {
      await saveServiceItem(item);
      onServicesUpdated(editableServices);
      showToast(t.admin.serviceSaved);
    } catch (err) {
      console.error('Failed saving service:', err);
      showToast('Erreur de sauvegarde.');
    }
  };

  const handleSaveZone = async (zone: ServiceZone) => {
    try {
      await saveZoneItem(zone);
      onZonesUpdated(editableZones);
      showToast(t.admin.zoneSaved);
    } catch (err) {
      console.error('Failed saving zone:', err);
      showToast('Erreur de sauvegarde.');
    }
  };

  const handleExportJson = () => {
    const payload = {
      company: COMPANY_CONFIG,
      services: editableServices,
      zones: editableZones,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bricolageConfig.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.admin.title}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-5xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0e203b] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-orange-400 shrink-0" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold">{t.admin.title}</h2>
              <p className="text-xs text-slate-300 hidden sm:block">{t.admin.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.admin.signOutBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.admin.close}
              className="p-2 rounded-lg hover:bg-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {!user ? (
            <div className="max-w-md mx-auto py-12 text-center space-y-5">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t.admin.signInPrompt}
              </p>
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold min-h-[48px] cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{t.admin.signInBtn}</span>
              </button>
              {authError && (
                <p className="text-xs text-red-600 dark:text-red-400">{authError}</p>
              )}
            </div>
          ) : !isAuthorizedAdmin ? (
            <div className="max-w-md mx-auto py-12 text-center space-y-4">
              <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                {t.admin.unauthorized}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
            </div>
          ) : (
            <>
              {/* Tabs + Utility */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {(
                    [
                      ['requests', t.admin.tabs.requests],
                      ['services', t.admin.tabs.services],
                      ['zones', t.admin.tabs.zones],
                    ] as const
                  ).map(([tabKey, label]) => (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() => setActiveTab(tabKey)}
                      className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        activeTab === tabKey
                          ? 'bg-[#0e203b] text-white dark:bg-orange-500'
                          : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {activeTab === 'requests' && (
                    <button
                      type="button"
                      onClick={() => void loadRequests()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-orange-500 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Actualiser</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-orange-500 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.admin.exportJson}</span>
                  </button>
                </div>
              </div>

              {toast && (
                <div
                  role="status"
                  className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-sm font-semibold text-emerald-800 dark:text-emerald-300"
                >
                  {toast}
                </div>
              )}

              {/* Tab 1: Requests */}
              {activeTab === 'requests' && (
                <div className="space-y-4">
                  {loadingRequests ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Chargement des demandes...
                    </p>
                  ) : requests.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
                      {t.admin.noRequests}
                    </p>
                  ) : (
                    requests.map((req) => (
                      <div
                        key={req.id}
                        className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400">
                              {req.trackingCode} · {req.preferredDateTime}
                            </p>
                            <h3 className="text-base font-bold text-[#0e203b] dark:text-white mt-0.5">
                              {req.customerName} —{' '}
                              <span dir="ltr" className="font-mono">
                                {req.phone}
                              </span>
                            </h3>
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              {lang === 'fr' ? req.serviceLabelFr : req.serviceLabelAr} ·{' '}
                              {req.neighborhood} · {req.estimatedRange}
                            </p>
                          </div>

                          <a
                            href={buildWhatsAppLink(
                              `Bonjour ${req.customerName}, suite à votre demande ${req.trackingCode} chez Bricolage Ouarzazate...`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {req.description}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 items-center">
                          <input
                            type="text"
                            maxLength={300}
                            value={noteDrafts[req.id] ?? ''}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))
                            }
                            placeholder={t.admin.technicianNotePlaceholder}
                            className="md:col-span-6 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                          />
                          <div className="md:col-span-6 flex flex-wrap items-center gap-2 justify-end">
                            {(
                              [
                                ['received', t.tracking.statuses.received.label],
                                ['en_route', t.tracking.statuses.en_route.label],
                                ['completed', t.tracking.statuses.completed.label],
                              ] as const
                            ).map(([statusKey, label]) => (
                              <button
                                key={statusKey}
                                type="button"
                                onClick={() => void handleStatusChange(req, statusKey)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                  req.status === statusKey
                                    ? 'bg-orange-500 text-white'
                                    : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-orange-500'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 2: Editable Services & MAD Prices */}
              {activeTab === 'services' && (
                <div className="space-y-4">
                  {editableServices.map((svc, idx) => (
                    <div
                      key={svc.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <label className="space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                          <span>Titre FR</span>
                          <input
                            type="text"
                            value={svc.titleFr}
                            onChange={(e) => {
                              const next = [...editableServices];
                              next[idx] = { ...svc, titleFr: e.target.value };
                              setEditableServices(next);
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                          />
                        </label>

                        <label className="space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                          <span>Affichage prix FR</span>
                          <input
                            type="text"
                            value={svc.priceLabelFr}
                            onChange={(e) => {
                              const next = [...editableServices];
                              next[idx] = { ...svc, priceLabelFr: e.target.value };
                              setEditableServices(next);
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                          />
                        </label>

                        <label className="space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                          <span>Min / Max (MAD)</span>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min={0}
                              value={svc.minPrice}
                              onChange={(e) => {
                                const next = [...editableServices];
                                next[idx] = { ...svc, minPrice: Number(e.target.value) };
                                setEditableServices(next);
                              }}
                              className="w-1/2 px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                            />
                            <input
                              type="number"
                              min={0}
                              value={svc.maxPrice}
                              onChange={(e) => {
                                const next = [...editableServices];
                                next[idx] = { ...svc, maxPrice: Number(e.target.value) };
                                setEditableServices(next);
                              }}
                              className="w-1/2 px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                            />
                          </div>
                        </label>

                        <div className="flex items-end justify-end">
                          <button
                            type="button"
                            onClick={() => void handleSaveService(svc)}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0e203b] hover:bg-orange-600 dark:bg-orange-500 text-white text-xs font-bold min-h-[38px] cursor-pointer"
                          >
                            <Save className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.admin.saveChanges}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 3: Editable Zones */}
              {activeTab === 'zones' && (
                <div className="space-y-3">
                  {editableZones.map((zone, idx) => (
                    <div
                      key={zone.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#0e203b] dark:text-white">
                          {zone.nameFr}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{zone.nameAr}</p>
                      </div>
                      <label className="space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                        <span>Déplacement (MAD)</span>
                        <input
                          type="number"
                          min={0}
                          value={zone.travelFeeMad}
                          onChange={(e) => {
                            const next = [...editableZones];
                            next[idx] = { ...zone, travelFeeMad: Number(e.target.value) };
                            setEditableZones(next);
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm font-mono tabular-nums text-slate-900 dark:text-white"
                        />
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                        <span>Délai FR</span>
                        <input
                          type="text"
                          value={zone.etaFr}
                          onChange={(e) => {
                            const next = [...editableZones];
                            next[idx] = { ...zone, etaFr: e.target.value };
                            setEditableZones(next);
                          }}
                          className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => void handleSaveZone(zone)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0e203b] hover:bg-orange-600 dark:bg-orange-500 text-white text-xs font-bold min-h-[38px] cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.admin.saveChanges}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
