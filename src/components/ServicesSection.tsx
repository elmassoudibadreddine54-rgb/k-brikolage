import { useState } from 'react';
import { ArrowRight, Calculator } from 'lucide-react';
import { getT } from '../i18n/translations';
import { Language, ServiceCategory, ServiceItem } from '../types/bricolage';
import { ServiceIcon } from './ServiceIcon';

interface ServicesSectionProps {
  lang: Language;
  services: ServiceItem[];
  onSelectServiceForBooking: (serviceId: string) => void;
  onSelectServiceForEstimator: (serviceId: string) => void;
}

const CATEGORIES: ServiceCategory[] = ['all', 'home', 'climate_energy', 'electronics', 'security_net'];

export function ServicesSection({
  lang,
  services,
  onSelectServiceForBooking,
  onSelectServiceForEstimator,
}: ServicesSectionProps) {
  const t = getT(lang);
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('all');

  const filteredServices =
    activeCategory === 'all'
      ? services
      : services.filter((item) => item.category === activeCategory);

  return (
    <section
      id="services"
      className="py-16 sm:py-20 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
              {t.services.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0e203b] dark:text-white">
              {t.services.title}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.services.subtitle}
            </p>
          </div>

          {/* Interactive Category Filter Segmented Control */}
          <div
            role="tablist"
            aria-label={t.services.eyebrow}
            className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl"
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
                    isActive
                      ? 'bg-[#0e203b] text-white dark:bg-orange-500 dark:text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {t.services.filters[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-Service Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {filteredServices.map((service) => {
            const title = lang === 'fr' ? service.titleFr : service.titleAr;
            const desc = lang === 'fr' ? service.descFr : service.descAr;
            const priceLabel = lang === 'fr' ? service.priceLabelFr : service.priceLabelAr;

            return (
              <article
                key={service.id}
                className="group flex flex-col justify-between bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 transition-colors hover:border-orange-400 dark:hover:border-orange-500"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#0e203b] dark:bg-slate-800 text-orange-400 flex items-center justify-center shrink-0">
                      <ServiceIcon name={service.icon} className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      {service.diagnosticFee > 0
                        ? `${t.services.diagnosticLabel} ${service.diagnosticFee} MAD`
                        : t.services.freeDiagnostic}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-[#0e203b] dark:text-white mb-2">
                    {title}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                    {desc}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
                  <p className="text-sm font-bold text-orange-600 dark:text-orange-400 tabular-nums">
                    {priceLabel}
                  </p>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectServiceForBooking(service.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0e203b] hover:bg-orange-600 dark:bg-orange-500 dark:hover:bg-orange-600 text-white text-sm font-semibold transition-colors min-h-[42px] cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.services.bookService}</span>
                      <ArrowRight
                        className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectServiceForEstimator(service.id)}
                      aria-label={`${t.services.estimateService} — ${title}`}
                      title={t.services.estimateService}
                      className="px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:border-orange-500 text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 transition-colors min-h-[42px] min-w-[42px] flex items-center justify-center cursor-pointer"
                    >
                      <Calculator className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
