export interface Pagination {
  total: number;
  perPage: number;
  page: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
  nextPage: string | null;
  previousPage: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

export interface PaginationParams {
  page?: number;
  perPage?: number;
}

export interface ServiceProviderSummary {
  id: string;
  name: string;
}

export interface ServiceListItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  provider: ServiceProviderSummary;
  imageUrls: string[];
}

export interface ServiceDetail {
  id: string;
  name: string;
  slug: string;
  price: number;
  provider: ServiceProviderSummary;
  imageUrls: string[];
  category: ServiceCategory;
}

export interface PriceFilter {
  min?: number;
  max?: number;
}

export interface ListServicesFilters {
  serviceIds?: string[];
  providerIds?: string[];
  categoryIds?: string[];
  price?: PriceFilter;
}

export interface ListServicesRequest {
  filters?: ListServicesFilters;
  pagination?: PaginationParams;
}

export type ListServicesResponse = PaginatedResponse<ServiceListItem>;

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
}

export interface ListCategoriesRequest {
  filters?: { categoryIds?: string[] };
  pagination?: PaginationParams;
}

export type ListCategoriesResponse = PaginatedResponse<ServiceCategory>;

export interface ProviderListItem {
  id: string;
  name: string;
  slug: string;
}

export interface ProviderDetail {
  id: string;
  name: string;
  slug: string;
  serviceCategories: ServiceCategory[];
  availability: unknown[];
}

export interface ListProvidersRequest {
  filters?: { providerIds?: string[]; categoryIds?: string[] };
  pagination?: PaginationParams;
}

export type ListProvidersResponse = PaginatedResponse<ProviderListItem>;

export interface AvailabilityItem {
  serviceId: string;
  quantity?: 1;
}

export interface AvailabilityCalendarRequest {
  month: number;
  year: number;
  items: AvailabilityItem[];
}

export type CalendarDayStatus = "available" | "fully_booked" | "closed";

export interface CalendarDay {
  date: string;
  status: CalendarDayStatus;
}

export interface AvailabilityCalendarResponse {
  calendar: CalendarDay[];
}

export interface AvailableSlotsRequest {
  date: string;
  items: AvailabilityItem[];
}

export interface TimeSlot {
  start: string;
  end: string;
}

export interface AvailableSlotsResponse {
  slots: TimeSlot[];
}

export interface BookingRequestPayload {
  serviceId: string;
  idempotencyKey: string;
  startsAt: string;
  email: string;
}

export interface BookingResponse {
  providerId: string;
  id: string;
  serviceId: string;
  startsAt: string;
}

export interface ApiErrorBody {
  statusCode: number;
  timestamp?: string;
  path?: string;
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
  metadata?: Record<string, unknown>;
}
