import { useState } from 'react';
import { Building2, Check, MessageCircle, Wrench } from 'lucide-react';
import { getT } from '../i18n/translations';
import { buildWhatsAppLink } from '../services/bricolageStore';
import { Language } from '../types/bricolage';

interface ProcessAndBusinessSectionProps {
  lang: Language;
}

const APPLIANCE_IMAGE = '/src/assets/images/tech_appliance_repair_1797246295399.jpg';

export function ProcessAndBusinessSection({ lang }: ProcessAndBusinessSectionProps) {
  const t = getT(lang);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <>
      {/* How It Works (4 Steps) */}
      <section className="py-16 sm:py-20 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2.5 mb-12">
            <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
              {t.howItWorks.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0e203b] dark:text-white">
              {t.howItWorks.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t.howItWorks.steps.map((step) => (
              <div
                key={step.num}
                className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <span className="inline-block font-mono text-2xl font-extrabold text-orange-500 tabular-nums">
                  {step.num}.
                </span>
                <h3 className="text-lg font-bold text-[#0e203b] dark:text-white">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us + Technician Proof Photo */}
      <section className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0e203b] min-h-[280px]">
              {!imgFailed ? (
                <img
                  src={APPLIANCE_IMAGE}
                  alt={
                    lang === 'fr'
                      ? 'Technicien diagnostiquant une machine à laver avec multimètre'
                      : 'تقني يفحص غسالة ملابس بجهاز القياس الاحترافي'
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover lg:h-full"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-white">
                  <Wrench className="w-10 h-10 text-orange-400 mb-2" aria-hidden="true" />
                  <p className="font-bold">{t.brand}</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center space-y-8">
              <div className="space-y-2.5">
                <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                  {t.whyUs.eyebrow}
                </p>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0e203b] dark:text-white">
                  {t.whyUs.title}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                {t.whyUs.items.map((item) => (
                  <div
                    key={item.title}
                    className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-4"
                  >
                    <h3 className="text-base font-bold text-[#0e203b] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Packs Entreprises (B2B Maintenance Contracts) */}
      <section
        id="business"
        className="py-16 sm:py-20 bg-[#0e203b] text-white border-t border-slate-800"
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-sm font-bold text-orange-400">{t.business.eyebrow}</p>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
                {t.business.title}
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                {t.business.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300">
              <Building2 className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
              <span>{t.business.targets.join(' · ')}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {t.business.packs.map((pack) => {
              const isHighlighted = 'highlighted' in pack && pack.highlighted;
              const msg =
                lang === 'fr'
                  ? `Bonjour Bricolage, je souhaite des informations sur le contrat entreprise "${pack.name}" à Ouarzazate.`
                  : `السلام عليكم بريكولاج، أرغب في تفاصيل عقد الصيانة المهني "${pack.name}" في ورزازات.`;

              return (
                <div
                  key={pack.name}
                  className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-6 border ${
                    isHighlighted
                      ? 'bg-[#163056] border-orange-400'
                      : 'bg-[#091527]/70 border-white/15'
                  }`}
                >
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-orange-300 mb-1">
                        {pack.audience}
                      </p>
                      <h3 className="text-xl font-bold text-white">{pack.name}</h3>
                    </div>

                    <div className="pb-4 border-b border-white/15">
                      <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-white">
                        {pack.price}
                      </p>
                      <p className="text-xs text-slate-300 mt-1">{pack.annualNote}</p>
                    </div>

                    <ul className="space-y-3 text-sm text-slate-200">
                      {pack.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className="w-4 h-4 text-orange-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={buildWhatsAppLink(msg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold transition-colors min-h-[48px] ${
                      isHighlighted
                        ? 'bg-orange-500 hover:bg-orange-600 text-white'
                        : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    <span>{t.business.cta}</span>
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
