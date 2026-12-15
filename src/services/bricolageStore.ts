import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import defaultConfig from '../config/bricolageConfig.json';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CustomerReviewRecord,
  NewRequestInput,
  RequestStatus,
  ServiceItem,
  ServiceRequestRecord,
  ServiceZone,
  TrackingTicketRecord,
} from '../types/bricolage';

export const COMPANY_CONFIG = defaultConfig.company;

export const DEFAULT_SERVICES: ServiceItem[] = defaultConfig.services as ServiceItem[];
export const DEFAULT_ZONES: ServiceZone[] = defaultConfig.zones as ServiceZone[];

export const SEED_REVIEWS: CustomerReviewRecord[] = [
  {
    id: 'seed-1',
    authorName: 'Hassan El Idrissi',
    neighborhood: 'Hay Asalam, Ouarzazate',
    serviceLabel: 'Climatisation',
    rating: 5,
    comment:
      'Nettoyage complet et recharge de gaz pour 2 clims avant les grosses chaleurs. Technicien ponctuel, travail propre et tarif exact.',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 24 * 6,
  },
  {
    id: 'seed-2',
    authorName: 'Nadia Benjelloun',
    neighborhood: 'Kasbah Taourirt',
    serviceLabel: 'Caméras de surveillance',
    rating: 5,
    comment:
      'Installation de 4 caméras pour notre maison d’hôtes avec accès direct sur mon téléphone. Explications claires et équipe très sérieuse.',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 24 * 14,
  },
  {
    id: 'seed-3',
    authorName: 'Youssef Ouhammou',
    neighborhood: 'Tabounte',
    serviceLabel: 'Électroménager',
    rating: 5,
    comment:
      'Machine à laver bloquée un dimanche matin. Diagnostic rapide, pompe changée en 1 heure et paiement après test. Je recommande.',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 24 * 22,
  },
];

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export function generateTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `BRI-${suffix}`;
}

function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

export async function fetchServicesCatalog(): Promise<ServiceItem[]> {
  try {
    const q = query(collection(db, 'services'), orderBy('sortOrder', 'asc'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_SERVICES;
    }
    const remoteById = new Map<string, ServiceItem>();
    snap.docs.forEach((d) => {
      const data = d.data();
      remoteById.set(d.id, {
        id: d.id,
        icon: String(data.icon ?? 'Wrench'),
        category: data.category as ServiceItem['category'],
        titleFr: String(data.titleFr ?? ''),
        titleAr: String(data.titleAr ?? ''),
        descFr: String(data.descFr ?? ''),
        descAr: String(data.descAr ?? ''),
        priceLabelFr: String(data.priceLabelFr ?? ''),
        priceLabelAr: String(data.priceLabelAr ?? ''),
        minPrice: Number(data.minPrice ?? 100),
        maxPrice: Number(data.maxPrice ?? 500),
        diagnosticFee: Number(data.diagnosticFee ?? 0),
        isQuoteOnly: Boolean(data.isQuoteOnly),
        sortOrder: Number(data.sortOrder ?? 99),
      });
    });
    const merged = DEFAULT_SERVICES.map((base) => remoteById.get(base.id) ?? base);
    remoteById.forEach((item, key) => {
      if (!merged.some((m) => m.id === key)) {
        merged.push(item);
      }
    });
    return merged.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    console.warn('Using bundled default services config:', error);
    return DEFAULT_SERVICES;
  }
}

export async function fetchZonesCatalog(): Promise<ServiceZone[]> {
  try {
    const q = query(collection(db, 'zones'), limit(30));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_ZONES;
    }
    const remoteById = new Map<string, ServiceZone>();
    snap.docs.forEach((d) => {
      const data = d.data();
      remoteById.set(d.id, {
        id: d.id,
        nameFr: String(data.nameFr ?? ''),
        nameAr: String(data.nameAr ?? ''),
        travelFeeMad: Number(data.travelFeeMad ?? 0),
        etaFr: String(data.etaFr ?? ''),
        etaAr: String(data.etaAr ?? ''),
        lat: Number(data.lat ?? COMPANY_CONFIG.hqLat),
        lng: Number(data.lng ?? COMPANY_CONFIG.hqLng),
      });
    });
    const merged = DEFAULT_ZONES.map((base) => remoteById.get(base.id) ?? base);
    remoteById.forEach((item, key) => {
      if (!merged.some((m) => m.id === key)) {
        merged.push(item);
      }
    });
    return merged;
  } catch (error) {
    console.warn('Using bundled default zones config:', error);
    return DEFAULT_ZONES;
  }
}

export async function saveServiceItem(item: ServiceItem): Promise<void> {
  const path = `services/${item.id}`;
  try {
    await setDoc(doc(db, 'services', item.id), {
      id: item.id,
      icon: item.icon.slice(0, 40),
      category: item.category,
      titleFr: item.titleFr.trim().slice(0, 100),
      titleAr: item.titleAr.trim().slice(0, 100),
      descFr: item.descFr.trim().slice(0, 260),
      descAr: item.descAr.trim().slice(0, 260),
      priceLabelFr: item.priceLabelFr.trim().slice(0, 120),
      priceLabelAr: item.priceLabelAr.trim().slice(0, 120),
      minPrice: Math.max(0, Math.min(50000, Number(item.minPrice) || 0)),
      maxPrice: Math.max(Number(item.minPrice) || 0, Math.min(100000, Number(item.maxPrice) || 0)),
      diagnosticFee: Math.max(0, Math.min(5000, Number(item.diagnosticFee) || 0)),
      isQuoteOnly: Boolean(item.isQuoteOnly),
      sortOrder: Math.max(0, Math.min(100, Number(item.sortOrder) || 1)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveZoneItem(zone: ServiceZone): Promise<void> {
  const path = `zones/${zone.id}`;
  try {
    await setDoc(doc(db, 'zones', zone.id), {
      id: zone.id,
      nameFr: zone.nameFr.trim().slice(0, 80),
      nameAr: zone.nameAr.trim().slice(0, 80),
      travelFeeMad: Math.max(0, Math.min(5000, Number(zone.travelFeeMad) || 0)),
      etaFr: zone.etaFr.trim().slice(0, 60),
      etaAr: zone.etaAr.trim().slice(0, 60),
      lat: Number(zone.lat),
      lng: Number(zone.lng),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitServiceRequest(
  input: NewRequestInput
): Promise<{ requestId: string; trackingCode: string }> {
  const requestId = generateDocId('req');
  const trackingCode = generateTrackingCode();
  const requestRef = doc(db, 'requests', requestId);
  const trackingRef = doc(db, 'tracking', trackingCode);

  const now = serverTimestamp();

  const batch = writeBatch(db);
  batch.set(requestRef, {
    trackingCode,
    customerName: input.customerName.trim().slice(0, 80),
    phone: input.phone.trim().slice(0, 25),
    zoneId: input.zoneId,
    neighborhood: input.neighborhood.trim().slice(0, 100),
    serviceId: input.serviceId,
    serviceLabelFr: input.serviceLabelFr.trim().slice(0, 100),
    serviceLabelAr: input.serviceLabelAr.trim().slice(0, 100),
    description: input.description.trim().slice(0, 1000),
    preferredDateTime: input.preferredDateTime.trim().slice(0, 60),
    estimatedRange: input.estimatedRange.trim().slice(0, 80),
    photoName: input.photoName.trim().slice(0, 140),
    status: 'received',
    technicianNote: '',
    createdAt: now,
    updatedAt: now,
  });

  batch.set(trackingRef, {
    trackingCode,
    requestId,
    serviceId: input.serviceId,
    serviceLabelFr: input.serviceLabelFr.trim().slice(0, 100),
    serviceLabelAr: input.serviceLabelAr.trim().slice(0, 100),
    zoneName: input.zoneName.trim().slice(0, 80),
    preferredDateTime: input.preferredDateTime.trim().slice(0, 60),
    status: 'received',
    technicianNote: '',
    createdAt: now,
    updatedAt: now,
  });

  try {
    await batch.commit();
    return { requestId, trackingCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `requests/${requestId}`);
  }
}

export async function lookupTrackingTicket(rawCode: string): Promise<TrackingTicketRecord | null> {
  const code = rawCode.trim().toUpperCase();
  if (!/^BRI-[A-Z0-9]{4,12}$/.test(code)) {
    return null;
  }
  const path = `tracking/${code}`;
  try {
    const snap = await getDoc(doc(db, 'tracking', code));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      trackingCode: String(data.trackingCode),
      requestId: String(data.requestId),
      serviceId: String(data.serviceId),
      serviceLabelFr: String(data.serviceLabelFr),
      serviceLabelAr: String(data.serviceLabelAr),
      zoneName: String(data.zoneName),
      preferredDateTime: String(data.preferredDateTime),
      status: data.status as RequestStatus,
      technicianNote: String(data.technicianNote ?? ''),
      createdAtMs: toMillis(data.createdAt),
      updatedAtMs: toMillis(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllRequestsForAdmin(): Promise<ServiceRequestRecord[]> {
  const path = 'requests';
  try {
    const q = query(collection(db, 'requests'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        trackingCode: String(data.trackingCode),
        customerName: String(data.customerName),
        phone: String(data.phone),
        zoneId: String(data.zoneId),
        neighborhood: String(data.neighborhood),
        serviceId: String(data.serviceId),
        serviceLabelFr: String(data.serviceLabelFr),
        serviceLabelAr: String(data.serviceLabelAr),
        description: String(data.description),
        preferredDateTime: String(data.preferredDateTime),
        estimatedRange: String(data.estimatedRange),
        photoName: String(data.photoName ?? ''),
        status: data.status as RequestStatus,
        technicianNote: String(data.technicianNote ?? ''),
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateRequestStatusAsAdmin(
  requestId: string,
  trackingCode: string,
  status: RequestStatus,
  technicianNote: string
): Promise<void> {
  const sanitizedNote = technicianNote.trim().slice(0, 300);
  const now = serverTimestamp();
  const batch = writeBatch(db);
  batch.update(doc(db, 'requests', requestId), {
    status,
    technicianNote: sanitizedNote,
    updatedAt: now,
  });
  batch.update(doc(db, 'tracking', trackingCode), {
    status,
    technicianNote: sanitizedNote,
    updatedAt: now,
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `requests/${requestId}`);
  }
}

export async function fetchCustomerReviews(): Promise<CustomerReviewRecord[]> {
  try {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(24));
    const snap = await getDocs(q);
    const liveReviews: CustomerReviewRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorName: String(data.authorName),
        neighborhood: String(data.neighborhood),
        serviceLabel: String(data.serviceLabel),
        rating: Number(data.rating ?? 5),
        comment: String(data.comment),
        createdAtMs: toMillis(data.createdAt),
      };
    });
    return [...liveReviews, ...SEED_REVIEWS];
  } catch (error) {
    console.warn('Falling back to initial reviews:', error);
    return SEED_REVIEWS;
  }
}

export async function createCustomerReview(input: {
  authorName: string;
  neighborhood: string;
  serviceLabel: string;
  rating: number;
  comment: string;
}): Promise<CustomerReviewRecord> {
  const reviewId = generateDocId('rev');
  const path = `reviews/${reviewId}`;
  const cleanRating = Math.max(1, Math.min(5, Math.round(input.rating)));
  const payload = {
    authorName: input.authorName.trim().slice(0, 60),
    neighborhood: input.neighborhood.trim().slice(0, 80),
    serviceLabel: input.serviceLabel.trim().slice(0, 100),
    rating: cleanRating,
    comment: input.comment.trim().slice(0, 500),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'reviews', reviewId), payload);
    return {
      id: reviewId,
      authorName: payload.authorName,
      neighborhood: payload.neighborhood,
      serviceLabel: payload.serviceLabel,
      rating: payload.rating,
      comment: payload.comment,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteReviewAsAdmin(reviewId: string): Promise<void> {
  const path = `reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${COMPANY_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
