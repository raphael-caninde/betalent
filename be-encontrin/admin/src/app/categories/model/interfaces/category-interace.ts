import type { Pagination } from '@/core/infra/interfaces/pagination-interface';

export interface CategoryItem {
  id: string;
  icon: string;
  title: string;
}

export interface CategoryResponse {
  data: CategoryItem[];
  pagination: Pagination;
}
