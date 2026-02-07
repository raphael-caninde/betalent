import type { Pagination } from '@/core/infra/interfaces/pagination-interface';

export interface EventItem {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  categoryId: string;
  image: string;
  isActive: boolean;
  isFeatured: boolean;
  latitude: number;
  longitude: number;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  link: string;
  limit: number;
}

export interface EventResponse {
  data: EventItem[];
  pagination: Pagination;
}
