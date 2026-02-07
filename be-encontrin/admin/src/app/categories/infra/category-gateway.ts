import { restClient } from '@/core/infra/rest-client';
import type {
  CategoryItem,
  CategoryResponse,
} from '../model/interfaces/category-interace';
import type { CategorySchema } from '../model/schemas/category-schema';

export const categoryGateway = {
  async listCategories({
    page,
    perPage,
  }: {
    page: number;
    perPage?: number;
  }): Promise<CategoryResponse> {
    const response = await restClient.get<CategoryResponse>(
      '/events/categories',
      { params: { page, perPage } },
    );

    return response.data;
  },

  async getCategoryById(categoryId: string): Promise<CategoryItem> {
    const response = await restClient.get<CategoryItem>(
      `/events/categories/${categoryId}`,
    );

    return response.data;
  },

  async createCategory(data: CategorySchema) {
    const response = await restClient.post('/events/categories', data);

    return response.data;
  },

  async updateCategory(data: CategorySchema) {
    const response = await restClient.put(
      `/events/categories/${data.id}`,
      data,
    );

    return response.data;
  },

  async deleteCategory(categoryId: string) {
    const response = await restClient.delete(
      `/events/categories/${categoryId}`,
    );

    return response.data;
  },
};
