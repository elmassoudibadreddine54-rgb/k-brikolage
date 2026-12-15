import { useEffect, useState } from 'react';
import { AdminModal } from './components/AdminModal';
import { FloatingActions } from './components/FloatingActions';
import { Footer } from './components/Footer';
import { GalleryReviewsFaqSection } from './components/GalleryReviewsFaqSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PriceEstimator } from './components/PriceEstimator';
import { ProcessAndBusinessSection } from './components/ProcessAndBusinessSection';
import { RequestAndTrackingSection } from './components/RequestAndTrackingSection';
import { ServicesSection } from './components/ServicesSection';
import { ZonesAndContactMap } from './components/ZonesAndContactMap';
import {
  DEFAULT_SERVICES,
  DEFAULT_ZONES,
  fetchCustomerReviews,
  fetchServicesCatalog,
  fetchZonesCatalog,
  SEED_REVIEWS,
} from './services/bricolageStore';
import {
  CustomerReviewRecord,
  Language,
  ServiceItem,
  ServiceZone,
  ThemeMode,
} from './types/bricolage';

const LANG_STORAGE_KEY = 'bricolage_lang';
const THEME_STORAGE_KEY = 'bricolage_theme';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'ar' ? 'ar' : 'fr';
    } catch {
      return 'fr';
    }
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [zones, setZones] = useState<ServiceZone[]>(DEFAULT_ZONES);
  const [reviews, setReviews] = useState<CustomerReviewRecord[]>(SEED_REVIEWS);

  const [estimatorServiceId, setEstimatorServiceId] = useState<string>(
    DEFAULT_SERVICES[0].id
  );
  const [prefilledServiceId, setPrefilledServiceId] = useState<string>(
    DEFAULT_SERVICES[1].id
  );
  const [prefilledZoneId, setPrefilledZoneId] = useState<string>(DEFAULT_ZONES[0].id);
  const [prefilledEstimate, setPrefilledEstimate] = useState<string>('');
  const [adminOpen, setAdminOpen] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Sync HTML dir, lang, and title
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'fr'
        ? 'Bricolage Ouarzazate – Réparation et Dépannage à Domicile'
        : 'بريكولاج ورزازات – خدمات الإصلاح والصيانة المنزلية';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Sync Light/Dark theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Listen for Google Maps Platform Demo Key quota banner trigger
  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Load persisted Firestore catalog & reviews on mount
  useEffect(() => {
    let active = true;
    Promise.all([
      fetchServicesCatalog(),
      fetchZonesCatalog(),
      fetchCustomerReviews(),
    ])
      .then(([loadedServices, loadedZones, loadedReviews]) => {
        if (!active) return;
        setServices(loadedServices);
        setZones(loadedZones);
        setReviews(loadedReviews);
      })
      .catch((err) => {
        console.warn('Catalog hydrate fallback:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectServiceForBooking = (serviceId: string) => {
    setPrefilledServiceId(serviceId);
    setPrefilledEstimate('');
    scrollToElement('request');
  };

  const handleSelectServiceForEstimator = (serviceId: string) => {
    setEstimatorServiceId(serviceId);
    scrollToElement('estimator');
  };

  const handleApplyEstimateToBooking = (payload: {
    serviceId: string;
    zoneId: string;
    estimatedRange: string;
  }) => {
    setPrefilledServiceId(payload.serviceId);
    setPrefilledZoneId(payload.zoneId);
    setPrefilledEstimate(payload.estimatedRange);
    scrollToElement('request');
  };

  const handleBookZone = (zoneId: string) => {
    setPrefilledZoneId(zoneId);
    scrollToElement('request');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar lang={lang} onJumpToQuote={() => scrollToElement('request')} />

      <main>
        <HeroSection
          lang={lang}
          theme={theme}
          onToggleLang={() => setLang((prev) => (prev === 'fr' ? 'ar' : 'fr'))}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onOpenAdmin={() => setAdminOpen(true)}
          onJumpToQuote={() => scrollToElement('request')}
        />

        <ServicesSection
          lang={lang}
          services={services}
          onSelectServiceForBooking={handleSelectServiceForBooking}
          onSelectServiceForEstimator={handleSelectServiceForEstimator}
        />

        <PriceEstimator
          lang={lang}
          services={services}
          zones={zones}
          selectedServiceId={estimatorServiceId}
          onChangeServiceId={setEstimatorServiceId}
          onApplyToBooking={handleApplyEstimateToBooking}
        />

        <ProcessAndBusinessSection lang={lang} />

        <RequestAndTrackingSection
          lang={lang}
          services={services}
          zones={zones}
          prefilledServiceId={prefilledServiceId}
          prefilledZoneId={prefilledZoneId}
          prefilledEstimate={prefilledEstimate}
        />

        <ZonesAndContactMap
          lang={lang}
          zones={zones}
          onBookZone={handleBookZone}
        />

        <GalleryReviewsFaqSection
          lang={lang}
          services={services}
          reviews={reviews}
          onReviewAdded={(created) => setReviews((prev) => [created, ...prev])}
        />
      </main>

      <Footer
        lang={lang}
        services={services}
        onSelectService={handleSelectServiceForBooking}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <FloatingActions lang={lang} />

      <AdminModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        lang={lang}
        services={services}
        zones={zones}
        onServicesUpdated={setServices}
        onZonesUpdated={setZones}
      />
    </div>
  );
}
