import { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {
  Clock,
  Facebook,
  Instagram,
  MapPin,
  MessageCircle,
  PhoneCall,
} from 'lucide-react';
import { getT } from '../i18n/translations';
import { buildWhatsAppLink, COMPANY_CONFIG } from '../services/bricolageStore';
import { Language, ServiceZone } from '../types/bricolage';

interface ZonesAndContactMapProps {
  lang: Language;
  zones: ServiceZone[];
  onBookZone: (zoneId: string) => void;
}

interface ZonePinProps {
  zone: ServiceZone;
  lang: Language;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
  onBookZone: (zoneId: string) => void;
}

function ZoneMarker({
  zone,
  lang,
  isSelected,
  onSelect,
  onClose,
  onBookZone,
}: ZonePinProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const t = getT(lang);
  const zoneName = lang === 'fr' ? zone.nameFr : zone.nameAr;
  const eta = lang === 'fr' ? zone.etaFr : zone.etaAr;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: zone.lat, lng: zone.lng }}
        onClick={onSelect}
        title={zoneName}
      >
        <Pin
          background={isSelected ? '#ea580c' : '#0e203b'}
          borderColor="#ffffff"
          glyphColor="#ffffff"
          scale={isSelected ? 1.2 : 1}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose} maxWidth={240}>
          <div className="p-1 text-slate-900 space-y-2" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <p className="font-bold text-sm text-[#0e203b]">{zoneName}</p>
            <p className="text-xs text-slate-600">
              {t.zones.travelFee}:{' '}
              <strong className="font-mono">
                {zone.travelFeeMad === 0 ? t.zones.free : `${zone.travelFeeMad} MAD`}
              </strong>
              {' · '}
              {eta}
            </p>
            <button
              type="button"
              onClick={() => onBookZone(zone.id)}
              className="w-full px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
            >
              {t.zones.bookZone}
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ZonesAndContactMap({
  lang,
  zones,
  onBookZone,
}: ZonesAndContactMapProps) {
  const t = getT(lang);
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    zones[0]?.id ?? 'ouarzazate-centre'
  );
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const selectedZone = zones.find((z) => z.id === selectedZoneId) ?? zones[0];
  const mapCenter = selectedZone
    ? { lat: selectedZone.lat, lng: selectedZone.lng }
    : { lat: COMPANY_CONFIG.hqLat, lng: COMPANY_CONFIG.hqLng };

  const contactWaMsg =
    lang === 'fr'
      ? 'Bonjour Bricolage Ouarzazate, je souhaite vous contacter pour un dépannage.'
      : 'السلام عليكم بريكولاج ورزازات، أرغب في التواصل معكم بخصوص إصلاح منزلي.';

  return (
    <section
      id="zones"
      className="py-16 sm:py-20 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Zones Header + Grid */}
        <div className="space-y-8">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
              {t.zones.eyebrow}
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0e203b] dark:text-white">
              {t.zones.title}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.zones.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {zones.map((zone) => {
              const name = lang === 'fr' ? zone.nameFr : zone.nameAr;
              const eta = lang === 'fr' ? zone.etaFr : zone.etaAr;
              const isSelected = zone.id === selectedZoneId;

              return (
                <div
                  key={zone.id}
                  onClick={() => setSelectedZoneId(zone.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedZoneId(zone.id);
                    }
                  }}
                  className={`p-5 rounded-2xl border transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? 'bg-[#0e203b] text-white border-[#0e203b] dark:bg-slate-800 dark:border-orange-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-orange-400'
                  }`}
                >
                  <div className="space-y-1">
                    <h3
                      className={`text-base font-bold ${
                        isSelected ? 'text-white' : 'text-[#0e203b] dark:text-white'
                      }`}
                    >
                      {name}
                    </h3>
                    <p
                      className={`text-xs ${
                        isSelected ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {t.zones.eta}: {eta}
                    </p>
                  </div>

                  <div className="text-end shrink-0">
                    <p
                      className={`text-sm font-mono font-bold tabular-nums ${
                        zone.travelFeeMad === 0
                          ? isSelected
                            ? 'text-emerald-300'
                            : 'text-emerald-700 dark:text-emerald-400'
                          : isSelected
                          ? 'text-orange-300'
                          : 'text-orange-600 dark:text-orange-400'
                      }`}
                    >
                      {zone.travelFeeMad === 0 ? t.zones.free : `${zone.travelFeeMad} MAD`}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onBookZone(zone.id);
                      }}
                      className={`text-xs font-semibold underline underline-offset-4 mt-1 cursor-pointer ${
                        isSelected
                          ? 'text-slate-200 hover:text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:text-orange-600'
                      }`}
                    >
                      {t.zones.bookZone}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Info + Interactive Google Map */}
        <div
          id="contact"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch pt-6 border-t border-slate-200 dark:border-slate-800"
        >
          {/* Contact Details */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-bold text-orange-600 dark:text-orange-400">
                {t.contact.eyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0e203b] dark:text-white">
                {t.contact.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.contact.subtitle}
              </p>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <PhoneCall className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.contact.phoneLabel}
                  </p>
                  <a
                    href={`tel:${COMPANY_CONFIG.phoneHref}`}
                    dir="ltr"
                    className="font-mono text-base font-bold text-[#0e203b] dark:text-white hover:text-orange-600 tabular-nums"
                  >
                    {COMPANY_CONFIG.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle
                  className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.contact.whatsappLabel}
                  </p>
                  <a
                    href={buildWhatsAppLink(contactWaMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-4"
                  >
                    WhatsApp · {COMPANY_CONFIG.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.contact.addressLabel}
                  </p>
                  <p className="font-medium text-slate-800 dark:text-slate-200">
                    {lang === 'fr' ? COMPANY_CONFIG.addressFr : COMPANY_CONFIG.addressAr}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.contact.hoursLabel}
                  </p>
                  <p className="font-medium text-slate-800 dark:text-slate-200">
                    {t.contact.hoursValue}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t.contact.socialsLabel}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Bricolage Ouarzazate"
                  className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-orange-500 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
                >
                  <Facebook className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Bricolage Ouarzazate"
                  className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-orange-500 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
                >
                  <Instagram className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Interactive Google Maps Platform Map */}
          <div className="lg:col-span-7 flex flex-col space-y-2.5">
            <div className="w-full h-[380px] sm:h-[440px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-900">
              {apiKey ? (
                <APIProvider
                  apiKey={apiKey}
                  libraries={['marker']}
                  language={lang}
                  region="MA"
                >
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={{ lat: COMPANY_CONFIG.hqLat, lng: COMPANY_CONFIG.hqLng }}
                    center={mapCenter}
                    defaultZoom={11}
                    gestureHandling="cooperative"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                  >
                    {zones.map((zone) => (
                      <ZoneMarker
                        key={zone.id}
                        zone={zone}
                        lang={lang}
                        isSelected={selectedZoneId === zone.id}
                        onSelect={() => setSelectedZoneId(zone.id)}
                        onClose={() => setSelectedZoneId('')}
                        onBookZone={onBookZone}
                      />
                    ))}
                  </GoogleMap>
                </APIProvider>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2">
                  <MapPin className="w-8 h-8 text-orange-500" aria-hidden="true" />
                  <p className="font-bold text-[#0e203b] dark:text-white">
                    Ouarzazate · Drâa-Tafilalet (30.9189, -6.8934)
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {lang === 'fr' ? COMPANY_CONFIG.addressFr : COMPANY_CONFIG.addressAr}
                  </p>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.contact.mapHint}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
