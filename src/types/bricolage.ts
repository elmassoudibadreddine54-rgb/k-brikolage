export type Language = 'fr' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type ServiceCategory = 'all' | 'home' | 'electronics' | 'climate_energy' | 'security_net';
export type RequestStatus = 'received' | 'en_route' | 'completed';

export interface ServiceItem {
  id: string;
  icon: string;
  category: Exclude<ServiceCategory, 'all'>;
  titleFr: string;
  titleAr: string;
  descFr: string;
  descAr: string;
  priceLabelFr: string;
  priceLabelAr: string;
  minPrice: number;
  maxPrice: number;
  diagnosticFee: number;
  isQuoteOnly: boolean;
  sortOrder: number;
}

export interface ServiceZone {
  id: string;
  nameFr: string;
  nameAr: string;
  travelFeeMad: number;
  etaFr: string;
  etaAr: string;
  lat: number;
  lng: number;
}

export interface ServiceRequestRecord {
  id: string;
  trackingCode: string;
  customerName: string;
  phone: string;
  zoneId: string;
  neighborhood: string;
  serviceId: string;
  serviceLabelFr: string;
  serviceLabelAr: string;
  description: string;
  preferredDateTime: string;
  estimatedRange: string;
  photoName: string;
  status: RequestStatus;
  technicianNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface TrackingTicketRecord {
  trackingCode: string;
  requestId: string;
  serviceId: string;
  serviceLabelFr: string;
  serviceLabelAr: string;
  zoneName: string;
  preferredDateTime: string;
  status: RequestStatus;
  technicianNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CustomerReviewRecord {
  id: string;
  authorName: string;
  neighborhood: string;
  serviceLabel: string;
  rating: number;
  comment: string;
  createdAtMs: number;
}

export interface NewRequestInput {
  customerName: string;
  phone: string;
  zoneId: string;
  zoneName: string;
  neighborhood: string;
  serviceId: string;
  serviceLabelFr: string;
  serviceLabelAr: string;
  description: string;
  preferredDateTime: string;
  estimatedRange: string;
  photoName: string;
}
