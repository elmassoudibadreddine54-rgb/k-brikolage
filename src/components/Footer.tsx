import { ShieldCheck } from 'lucide-react';
import { getT } from '../i18n/translations';
import { COMPANY_CONFIG } from '../services/bricolageStore';
import { Language, ServiceItem } from '../types/bricolage';

interface FooterProps {
  lang: Language;
  services: ServiceItem[];
  onSelectService: (serviceId: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({
  lang,
  services,
  onSelectService,
  onOpenAdmin,
}: FooterProps) {
  const t = getT(lang);

  return (
    <footer className="bg-[#091527] text-slate-300 border-t border-slate-800 pb-20 md:pb-10 pt-14">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-3">
            <a
              href="#top"
              className="text-2xl font-extrabold tracking-tight text-white inline-block"
            >
              {t.brand}
              <span className="text-orange-500">.</span>
            </a>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              {t.footer.tagline}
            </p>
            <p dir="ltr" className="font-mono text-sm font-semibold text-orange-400 tabular-nums">
              {COMPANY_CONFIG.phoneDisplay}
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-white">{t.footer.quickLinks}</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#services" className="hover:text-orange-400 transition-colors">
                  {t.nav.services}
                </a>
              </li>
              <li>
                <a href="#estimator" className="hover:text-orange-400 transition-colors">
                  {t.nav.estimator}
                </a>
              </li>
              <li>
                <a href="#business" className="hover:text-orange-400 transition-colors">
                  {t.nav.business}
                </a>
              </li>
              <li>
                <a href="#zones" className="hover:text-orange-400 transition-colors">
                  {t.nav.zones}
                </a>
              </li>
              <li>
                <a href="#tracking" className="hover:text-orange-400 transition-colors">
                  {t.nav.tracking}
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-orange-400 transition-colors">
                  {t.contact.eyebrow}
                </a>
              </li>
            </ul>
          </div>

          {/* Popular Services */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-white">{t.footer.servicesCol}</h3>
            <ul className="space-y-2 text-sm">
              {services.slice(0, 6).map((svc) => (
                <li key={svc.id}>
                  <button
                    type="button"
                    onClick={() => onSelectService(svc.id)}
                    className="hover:text-orange-400 transition-colors text-start cursor-pointer"
                  >
                    {lang === 'fr' ? svc.titleFr : svc.titleAr}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Admin */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-white">{t.footer.legalCol}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{t.footer.legalText}</p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-400 hover:text-orange-300 underline underline-offset-4 pt-1 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.admin.buttonLabel}</span>
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.privacy}</p>
        </div>
      </div>
    </footer>
  );
}
