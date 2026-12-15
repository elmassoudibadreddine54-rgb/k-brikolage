import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  Search,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { getT } from '../i18n/translations';
import {
  buildWhatsAppLink,
  lookupTrackingTicket,
  submitServiceRequest,
} from '../services/bricolageStore';
import {
  Language,
  ServiceItem,
  ServiceZone,
  TrackingTicketRecord,
} from '../types/bricolage';

interface RequestAndTrackingSectionProps {
  lang: Language;
  services: ServiceItem[];
  zones: ServiceZone[];
  prefilledServiceId: string;
  prefilledZoneId: string;
  prefilledEstimate: string;
}

const RECENT_CODE_KEY = 'bricolage_last_tracking_code';

export function RequestAndTrackingSection({
  lang,
  services,
  zones,
  prefilledServiceId,
  prefilledZoneId,
  prefilledEstimate,
}: RequestAndTrackingSectionProps) {
  const t = getT(lang);

  // Request Form State
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [zoneId, setZoneId] = useState(prefilledZoneId || zones[0]?.id || 'ouarzazate-centre');
  const [neighborhood, setNeighborhood] = useState('');
  const [serviceId, setServiceId] = useState(
    prefilledServiceId || services[0]?.id || 'electromenager'
  );
  const [preferredDateTime, setPreferredDateTime] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 2, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [description, setDescription] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Confirmation State
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [submittedWhatsAppUrl, setSubmittedWhatsAppUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Tracking State
  const [trackingInput, setTrackingInput] = useState('');
  const [recentCode, setRecentCode] = useState<string | null>(() => {
    try {
      return localStorage.getItem(RECENT_CODE_KEY);
    } catch {
      return null;
    }
  });
  const [trackingResult, setTrackingResult] = useState<TrackingTicketRecord | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingNotFound, setTrackingNotFound] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (prefilledServiceId) setServiceId(prefilledServiceId);
  }, [prefilledServiceId]);

  useEffect(() => {
    if (prefilledZoneId) setZoneId(prefilledZoneId);
  }, [prefilledZoneId]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoName(file.name.slice(0, 140));
    setPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const clearPhoto = () => {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoName('');
    setPhotoPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanNeighborhood = neighborhood.trim();
    const cleanDesc = description.trim();

    if (
      cleanName.length < 2 ||
      cleanPhone.replace(/\D/g, '').length < 8 ||
      cleanNeighborhood.length < 2 ||
      cleanDesc.length < 5
    ) {
      setFormError(t.requestForm.validationError);
      return;
    }

    const selectedService = services.find((s) => s.id === serviceId) ?? services[0];
    const selectedZone = zones.find((z) => z.id === zoneId) ?? zones[0];
    if (!selectedService || !selectedZone) return;

    const estimateText =
      prefilledEstimate ||
      (lang === 'fr' ? selectedService.priceLabelFr : selectedService.priceLabelAr);

    setSubmitting(true);
    try {
      const { trackingCode } = await submitServiceRequest({
        customerName: cleanName,
        phone: cleanPhone,
        zoneId: selectedZone.id,
        zoneName: lang === 'fr' ? selectedZone.nameFr : selectedZone.nameAr,
        neighborhood: cleanNeighborhood,
        serviceId: selectedService.id,
        serviceLabelFr: selectedService.titleFr,
        serviceLabelAr: selectedService.titleAr,
        description: cleanDesc,
        preferredDateTime: preferredDateTime.replace('T', ' '),
        estimatedRange: estimateText,
        photoName,
      });

      const waLines =
        lang === 'fr'
          ? [
              `Bonjour Bricolage Ouarzazate (${trackingCode})`,
              `Nom : ${cleanName}`,
              `Téléphone : ${cleanPhone}`,
              `Zone : ${selectedZone.nameFr} (${cleanNeighborhood})`,
              `Service : ${selectedService.titleFr}`,
              `Date/heure : ${preferredDateTime.replace('T', ' ')}`,
              `Estimation : ${estimateText}`,
              `Problème : ${cleanDesc}`,
              photoName ? `Photo prête à joindre : ${photoName}` : '',
            ]
          : [
              `السلام عليكم بريكولاج ورزازات (${trackingCode})`,
              `الاسم: ${cleanName}`,
              `الهاتف: ${cleanPhone}`,
              `المنطقة: ${selectedZone.nameAr} (${cleanNeighborhood})`,
              `الخدمة: ${selectedService.titleAr}`,
              `الموعد: ${preferredDateTime.replace('T', ' ')}`,
              `التقدير: ${estimateText}`,
              `الوصف: ${cleanDesc}`,
              photoName ? `صورة جاهزة للإرسال: ${photoName}` : '',
            ];

      const waUrl = buildWhatsAppLink(waLines.filter(Boolean).join('\n'));
      setSubmittedCode(trackingCode);
      setSubmittedWhatsAppUrl(waUrl);
      setRecentCode(trackingCode);
      setTrackingInput(trackingCode);
      try {
        localStorage.setItem(RECENT_CODE_KEY, trackingCode);
      } catch {
        // ignore storage quota errors
      }
    } catch (err) {
      console.error('Request submission failed:', err);
      setFormError(
        lang === 'fr'
          ? 'Impossible d’enregistrer la demande pour le moment. Contactez-nous directement par WhatsApp ou téléphone.'
          : 'تعذر تسجيل الطلب حالياً. يرجى التواصل معنا مباشرة عبر واتساب أو الهاتف.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!submittedCode) return;
    try {
      await navigator.clipboard.writeText(submittedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleTrackLookup = async (codeToCheck?: string) => {
    const queryCode = (codeToCheck ?? trackingInput).trim().toUpperCase();
    if (!queryCode) return;
    setTrackingInput(queryCode);
    setTrackingLoading(true);
    setTrackingNotFound(false);
    try {
      const result = await lookupTrackingTicket(queryCode);
      if (!result) {
        setTrackingResult(null);
        setTrackingNotFound(true);
      } else {
        setTrackingResult(result);
      }
    } catch (err) {
      console.error('Tracking lookup failed:', err);
      setTrackingResult(null);
      setTrackingNotFound(true);
    } finally {
      setTrackingLoading(false);
    }
  };

  const resetForm = () => {
    setSubmittedCode(null);
    setSubmittedWhatsAppUrl('');
    setCustomerName('');
    setPhone('');
    setNeighborhood('');
    setDescription('');
    clearPhoto();
  };

  const stepsOrder: Array<'received' | 'en_route' | 'completed'> = [
    'received',
    'en_route',
    'completed',
  ];
  const activeStepIdx = trackingResult ? stepsOrder.indexOf(trackingResult.status) : -1;

  return (
    <section
      id="request"
      className="py-16 sm:py-20 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Request Form Column */}
          <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <div className="space-y-2 mb-6">
              <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                {t.requestForm.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0e203b] dark:text-white">
                {t.requestForm.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                {t.requestForm.subtitle}
              </p>
            </div>

            {submittedCode ? (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-[#0e203b] dark:text-white">
                      {t.requestForm.successTitle}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {t.requestForm.successSubtitle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.requestForm.trackingCodeLabel}
                    </p>
                    <p
                      dir="ltr"
                      className="text-2xl font-mono font-extrabold tracking-wider text-[#0e203b] dark:text-orange-400 tabular-nums"
                    >
                      {submittedCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-orange-500 min-h-[40px] cursor-pointer"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>{copied ? t.requestForm.copied : t.requestForm.copyCode}</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={submittedWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-colors min-h-[48px]"
                  >
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                    <span>{t.requestForm.openWhatsappAgain}</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => void handleTrackLookup(submittedCode)}
                    className="px-5 py-3.5 rounded-xl bg-[#0e203b] hover:bg-[#163056] dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-sm font-semibold transition-colors min-h-[48px] cursor-pointer"
                  >
                    {t.requestForm.trackNow}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  className="text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 underline underline-offset-4 cursor-pointer"
                >
                  {t.requestForm.newRequest}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="req-name"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {t.requestForm.name} *
                    </label>
                    <input
                      id="req-name"
                      type="text"
                      required
                      maxLength={80}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t.requestForm.namePlaceholder}
                      className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[46px]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="req-phone"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {t.requestForm.phone} *
                    </label>
                    <input
                      id="req-phone"
                      type="tel"
                      required
                      dir="ltr"
                      maxLength={25}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.requestForm.phonePlaceholder}
                      className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[46px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="req-zone"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {t.requestForm.zone} *
                    </label>
                    <select
                      id="req-zone"
                      value={zoneId}
                      onChange={(e) => setZoneId(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[46px]"
                    >
                      {zones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {lang === 'fr' ? z.nameFr : z.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="req-neighborhood"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {t.requestForm.neighborhood} *
                    </label>
                    <input
                      id="req-neighborhood"
                      type="text"
                      required
                      maxLength={100}
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder={t.requestForm.neighborhoodPlaceholder}
                      className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[46px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="req-service"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {t.requestForm.service} *
                    </label>
                    <select
                      id="req-service"
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[46px]"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {lang === 'fr' ? s.titleFr : s.titleAr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="req-datetime"
                      className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                    >
                      {t.requestForm.dateTime} *
                    </label>
                    <input
                      id="req-datetime"
                      type="datetime-local"
                      required
                      value={preferredDateTime}
                      onChange={(e) => setPreferredDateTime(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[46px]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="req-desc"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {t.requestForm.description} *
                  </label>
                  <textarea
                    id="req-desc"
                    rows={3}
                    required
                    maxLength={1000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.requestForm.descriptionPlaceholder}
                    className="w-full px-3.5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {/* Photo Upload */}
                <div className="space-y-2">
                  <label
                    htmlFor="req-photo"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                  >
                    {t.requestForm.photo}
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="req-photo"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-dashed border-slate-400 dark:border-slate-600 hover:border-orange-500 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer min-h-[44px]"
                    >
                      <Camera className="w-4 h-4 text-orange-500" aria-hidden="true" />
                      <span>{photoName ? t.requestForm.photoSelected : t.requestForm.photo}</span>
                    </label>
                    <input
                      ref={fileInputRef}
                      id="req-photo"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                    {photoPreviewUrl && (
                      <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-1.5 pr-3">
                        <img
                          src={photoPreviewUrl}
                          alt={photoName}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300 max-w-[140px] truncate">
                          {photoName}
                        </span>
                        <button
                          type="button"
                          onClick={clearPhoto}
                          aria-label={t.requestForm.removePhoto}
                          className="p-1 text-slate-500 hover:text-red-600 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.requestForm.photoHint}
                  </p>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="text-sm font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl px-4 py-3"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:opacity-60 active:scale-[0.99] text-white text-base font-bold transition-all min-h-[54px] cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  <span>{submitting ? t.requestForm.submitting : t.requestForm.submit}</span>
                </button>
              </form>
            )}
          </div>

          {/* Live Tracking Column */}
          <div
            id="tracking"
            className="lg:col-span-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-2">
              <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                {t.tracking.eyebrow}
              </p>
              <h2 className="text-2xl font-extrabold text-[#0e203b] dark:text-white">
                {t.tracking.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {t.tracking.subtitle}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleTrackLookup();
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                dir="ltr"
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value.toUpperCase())}
                placeholder={t.tracking.placeholder}
                aria-label={t.tracking.title}
                className="flex-1 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[46px]"
              />
              <button
                type="submit"
                disabled={trackingLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0e203b] hover:bg-[#163056] dark:bg-orange-500 dark:hover:bg-orange-600 text-white text-sm font-bold transition-colors min-h-[46px] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>{trackingLoading ? t.tracking.searching : t.tracking.button}</span>
              </button>
            </form>

            {recentCode && !trackingResult && (
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <span>{t.tracking.recentCode}</span>
                <button
                  type="button"
                  onClick={() => void handleTrackLookup(recentCode)}
                  dir="ltr"
                  className="font-mono font-bold text-orange-600 dark:text-orange-400 underline underline-offset-4 cursor-pointer"
                >
                  {recentCode}
                </button>
              </div>
            )}

            {trackingNotFound && (
              <p
                role="status"
                className="text-sm text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl p-4"
              >
                {t.tracking.notFound}
              </p>
            )}

            {trackingResult && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <p
                      dir="ltr"
                      className="font-mono text-base font-extrabold text-orange-600 dark:text-orange-400"
                    >
                      {trackingResult.trackingCode}
                    </p>
                    <p className="text-base font-bold text-[#0e203b] dark:text-white mt-0.5">
                      {lang === 'fr'
                        ? trackingResult.serviceLabelFr
                        : trackingResult.serviceLabelAr}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {trackingResult.zoneName}
                  </span>
                </div>

                {/* 3-Step Status Timeline */}
                <ol className="space-y-4">
                  {stepsOrder.map((st, idx) => {
                    const reached = idx <= activeStepIdx;
                    const Icon =
                      st === 'received' ? Clock : st === 'en_route' ? Truck : Wrench;
                    const info = t.tracking.statuses[st];

                    return (
                      <li key={st} className="flex items-start gap-3.5">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            reached
                              ? 'bg-orange-500 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="space-y-0.5">
                          <p
                            className={`text-sm font-bold ${
                              reached
                                ? 'text-[#0e203b] dark:text-white'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          >
                            {info.label}
                          </p>
                          {idx === activeStepIdx && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {info.desc}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>

                {trackingResult.technicianNote && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {t.tracking.noteLabel}
                    </p>
                    <p className="text-sm text-slate-800 dark:text-slate-200">
                      {trackingResult.technicianNote}
                    </p>
                  </div>
                )}

                <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
                  <span>{t.tracking.slotLabel}</span>
                  <span dir="ltr" className="font-mono tabular-nums">
                    {trackingResult.preferredDateTime}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
