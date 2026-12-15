import { useState } from 'react';
import {
  ArrowRight,
  Globe,
  MessageCircle,
  Moon,
  PhoneCall,
  ShieldCheck,
  Sun,
  Wrench,
} from 'lucide-react';
import { getT } from '../i18n/translations';
import { buildWhatsAppLink, COMPANY_CONFIG } from '../services/bricolageStore';
import { Language, ThemeMode } from '../types/bricolage';

interface HeroSectionProps {
  lang: Language;
  theme: ThemeMode;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onOpenAdmin: () => void;
  onJumpToQuote: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_technician_ouarzazate_1797246292974.jpg';

export function HeroSection({
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onOpenAdmin,
  onJumpToQuote,
}: HeroSectionProps) {
  const t = getT(lang);
  const [imgFailed, setImgFailed] = useState(false);

  const whatsappHeroMsg =
    lang === 'fr'
      ? 'Bonjour Bricolage Ouarzazate, j’ai besoin d’un dépannage à domicile.'
      : 'السلام عليكم بريكولاج ورزازات، أحتاج إلى خدمة إصلاح منزلي.';

  return (
    <section id="top" className="bg-slate-50 dark:bg-slate-950">
      {/* 24/7 Emergency Strip + Language / Theme Utility Controls */}
      <div className="bg-[#0e203b] text-white border-b border-slate-800">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-orange-400">{t.emergency.label}</span>
            <span className="hidden lg:inline text-slate-300" aria-hidden="true">
              ·
            </span>
            <a
              href={`tel:${COMPANY_CONFIG.phoneHref}`}
              dir="ltr"
              className="inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums text-white hover:text-orange-300 transition-colors underline underline-offset-4"
            >
              <PhoneCall className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
              {COMPANY_CONFIG.phoneDisplay}
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleLang}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer"
              aria-label={lang === 'fr' ? 'Passer en arabe' : 'التبديل إلى الفرنسية'}
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'fr' ? 'العربية' : 'Français'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center justify-center p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors min-w-[34px] min-h-[34px] cursor-pointer"
              aria-label={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
              title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-orange-300" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/20 hover:bg-white/10 text-slate-100 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
              <span>{t.admin.buttonLabel}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Hero 2-Column Split */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs sm:text-sm font-semibold text-orange-600 dark:text-orange-400 tracking-tight">
              {t.hero.kicker}
            </p>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-[#0e203b] dark:text-white leading-[1.12]">
              {t.hero.headline}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            <p className="text-sm sm:text-base font-bold text-[#0e203b] dark:text-orange-300">
              « {t.slogan} »
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onJumpToQuote}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white text-base font-bold transition-all min-h-[52px] cursor-pointer whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
              >
                <span>{t.hero.ctaQuote}</span>
                <ArrowRight
                  className={`w-5 h-5 ${lang === 'ar' ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              <a
                href={buildWhatsAppLink(whatsappHeroMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#0e203b] hover:bg-[#163056] dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-base font-bold transition-colors min-h-[52px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e203b]"
              >
                <MessageCircle className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                <span>{t.hero.ctaWhatsapp}</span>
              </a>
            </div>
          </div>

          {/* Visual Anchor Column */}
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#0e203b] min-h-[280px] sm:min-h-[380px] lg:min-h-[440px] border border-slate-200 dark:border-slate-800">
            {!imgFailed ? (
              <img
                src={HERO_IMAGE}
                alt={
                  lang === 'fr'
                    ? 'Technicien Bricolage en intervention de climatisation à Ouarzazate'
                    : 'تقني بريكولاج أثناء صيانة مكيف هواء في منزل بورزازات'
                }
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover lg:h-full"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#0e203b] to-[#1f4173] text-white">
                <Wrench className="w-12 h-12 text-orange-400 mb-3" aria-hidden="true" />
                <p className="text-lg font-bold">{t.brand} · Ouarzazate</p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#091527]/90 via-[#091527]/50 to-transparent p-5 sm:p-6">
              <p className="text-sm sm:text-base font-semibold text-white">
                {t.emergency.sub}
              </p>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof / KPI Strip Below Hero Split */}
        <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 border-t border-slate-200 dark:border-slate-800 pt-7">
          {t.hero.stats.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="text-2xl sm:text-3xl font-extrabold text-[#0e203b] dark:text-white tabular-nums">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
