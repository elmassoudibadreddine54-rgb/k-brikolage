import { MessageCircle, PhoneCall } from 'lucide-react';
import { getT } from '../i18n/translations';
import { buildWhatsAppLink, COMPANY_CONFIG } from '../services/bricolageStore';
import { Language } from '../types/bricolage';

interface FloatingActionsProps {
  lang: Language;
}

export function FloatingActions({ lang }: FloatingActionsProps) {
  const t = getT(lang);
  const waMsg =
    lang === 'fr'
      ? 'Bonjour Bricolage Ouarzazate, j’ai besoin d’un technicien à domicile.'
      : 'السلام عليكم بريكولاج ورزازات، أحتاج إلى تقني لإصلاح منزلي.';

  return (
    <>
      {/* Desktop Floating WhatsApp Action */}
      <a
        href={buildWhatsAppLink(waMsg)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.footer.whatsappBtn}
        className="hidden md:inline-flex fixed bottom-6 end-6 z-40 items-center gap-2.5 px-5 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98]"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        <span>WhatsApp</span>
      </a>

      {/* Mobile Sticky Bottom Quick Bar (56px height, respects 15% mobile sticky cap) */}
      <div className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 px-3 py-2 h-14">
        <div className="grid grid-cols-2 gap-2.5 h-full">
          <a
            href={`tel:${COMPANY_CONFIG.phoneHref}`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0e203b] text-white text-sm font-bold h-full"
          >
            <PhoneCall className="w-4 h-4 text-orange-400" aria-hidden="true" />
            <span>{t.footer.callBtn}</span>
          </a>
          <a
            href={buildWhatsAppLink(waMsg)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white text-sm font-bold h-full"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>{t.footer.whatsappBtn}</span>
          </a>
        </div>
      </div>
    </>
  );
}
