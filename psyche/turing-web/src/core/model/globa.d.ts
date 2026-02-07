export {};

declare global {
  interface WithPagination<T> {
    data: T[];
    pagination: {
      total: number;
      totalPages: number;
      currentPage: number;
      perPage: number;
    };
  }
}
