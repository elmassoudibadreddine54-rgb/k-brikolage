import { useMemo, useState } from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import { getT } from '../i18n/translations';
import { Language, ServiceItem, ServiceZone } from '../types/bricolage';

interface PriceEstimatorProps {
  lang: Language;
  services: ServiceItem[];
  zones: ServiceZone[];
  selectedServiceId: string;
  onChangeServiceId: (id: string) => void;
  onApplyToBooking: (payload: {
    serviceId: string;
    zoneId: string;
    estimatedRange: string;
  }) => void;
}

type Complexity = 'simple' | 'medium' | 'complex';

export function PriceEstimator({
  lang,
  services,
  zones,
  selectedServiceId,
  onChangeServiceId,
  onApplyToBooking,
}: PriceEstimatorProps) {
  const t = getT(lang);
  const [zoneId, setZoneId] = useState<string>(zones[0]?.id ?? 'ouarzazate-centre');
  const [isUrgent, setIsUrgent] = useState(false);
  const [complexity, setComplexity] = useState<Complexity>('medium');

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? services[0],
    [services, selectedServiceId]
  );

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === zoneId) ?? zones[0],
    [zones, zoneId]
  );

  const estimate = useMemo(() => {
    if (!selectedService || !selectedZone) {
      return { low: 100, high: 300, travel: 0, label: '100 – 300 MAD' };
    }
    const travel = selectedZone.travelFeeMad;
    const urgentFee = isUrgent ? 50 : 0;

    if (selectedService.isQuoteOnly) {
      return {
        low: selectedService.minPrice + travel + urgentFee,
        high: selectedService.maxPrice + travel + urgentFee,
        travel,
        label: t.estimator.onQuote,
      };
    }

    const span = Math.max(80, selectedService.maxPrice - selectedService.minPrice);
    let low = selectedService.minPrice;
    let high = selectedService.minPrice + Math.round(span * 0.45);

    if (complexity === 'simple') {
      low = selectedService.minPrice;
      high = selectedService.minPrice + Math.round(span * 0.28);
    } else if (complexity === 'medium') {
      low = selectedService.minPrice + Math.round(span * 0.15);
      high = selectedService.minPrice + Math.round(span * 0.55);
    } else {
      low = selectedService.minPrice + Math.round(span * 0.45);
      high = selectedService.maxPrice;
    }

    const finalLow = Math.round((low + travel + urgentFee) / 10) * 10;
    const finalHigh = Math.max(finalLow + 50, Math.round((high + travel + urgentFee) / 10) * 10);

    return {
      low: finalLow,
      high: finalHigh,
      travel,
      label: `${finalLow} – ${finalHigh} MAD`,
    };
  }, [selectedService, selectedZone, isUrgent, complexity, t.estimator.onQuote]);

  if (!selectedService || !selectedZone) return null;

  return (
    <section
      id="estimator"
      className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Controls */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                {t.estimator.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0e203b] dark:text-white">
                {t.estimator.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                {t.estimator.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label
                  htmlFor="estimator-service"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  {t.estimator.serviceLabel}
                </label>
                <select
                  id="estimator-service"
                  value={selectedService.id}
                  onChange={(e) => onChangeServiceId(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[46px]"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {lang === 'fr' ? s.titleFr : s.titleAr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="estimator-zone"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  {t.estimator.zoneLabel}
                </label>
                <select
                  id="estimator-zone"
                  value={selectedZone.id}
                  onChange={(e) => setZoneId(e.target.value)}
                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[46px]"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {lang === 'fr' ? z.nameFr : z.nameAr} (
                      {z.travelFeeMad === 0 ? t.zones.free : `+${z.travelFeeMad} MAD`})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                {t.estimator.complexityLabel}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    ['simple', t.estimator.complexitySimple],
                    ['medium', t.estimator.complexityMedium],
                    ['complex', t.estimator.complexityComplex],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setComplexity(key)}
                    className={`px-3.5 py-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors min-h-[44px] cursor-pointer ${
                      complexity === key
                        ? 'bg-[#0e203b] text-white border-[#0e203b] dark:bg-orange-500 dark:border-orange-500'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-orange-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                {t.estimator.urgencyLabel}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsUrgent(false)}
                  className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-colors min-h-[44px] cursor-pointer ${
                    !isUrgent
                      ? 'bg-[#0e203b] text-white border-[#0e203b] dark:bg-orange-500 dark:border-orange-500'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {t.estimator.urgencyNormal}
                </button>
                <button
                  type="button"
                  onClick={() => setIsUrgent(true)}
                  className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-colors min-h-[44px] cursor-pointer ${
                    isUrgent
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {t.estimator.urgencyUrgent}
                </button>
              </div>
            </div>
          </div>

          {/* Live Estimate Output */}
          <div className="lg:col-span-5 bg-[#0e203b] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-orange-400 text-sm font-semibold">
                <Calculator className="w-5 h-5" aria-hidden="true" />
                <span>{t.estimator.resultTitle}</span>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-slate-300">
                  {lang === 'fr' ? selectedService.titleFr : selectedService.titleAr}
                  {' · '}
                  {lang === 'fr' ? selectedZone.nameFr : selectedZone.nameAr}
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-white pt-1">
                  {estimate.label}
                </p>
              </div>

              <div className="border-t border-white/15 pt-4 space-y-2 text-sm text-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">{t.zones.travelFee}</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {estimate.travel === 0 ? t.estimator.freeTravel : `${estimate.travel} MAD`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">{t.services.diagnosticLabel}</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {selectedService.diagnosticFee === 0
                      ? t.services.freeDiagnostic
                      : `${selectedService.diagnosticFee} MAD`}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">{t.zones.eta}</span>
                  <span className="font-semibold">
                    {lang === 'fr' ? selectedZone.etaFr : selectedZone.etaAr}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                {t.estimator.quoteNote}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onApplyToBooking({
                  serviceId: selectedService.id,
                  zoneId: selectedZone.id,
                  estimatedRange: estimate.label,
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white text-base font-bold transition-all min-h-[52px] cursor-pointer"
            >
              <span>{t.estimator.useInForm}</span>
              <ArrowRight
                className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
