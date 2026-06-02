export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T, F = Record<string, unknown>> {
  message: string;
  data: {
    data: T;
    pagination: Pagination | null;
    filters: F | null;
    status: string;
    statusCode: number;
  };
}

export const apiResponse = <T, F = Record<string, unknown>>(
  message: string,
  data: T,
  statusCode = 200,
  pagination: Pagination | null = null,
  filters: F | null = null,
  status = 'success',
): ApiResponse<T, F> => ({
  message,
  data: {
    data,
    pagination,
    filters,
    status,
    statusCode,
  },
});
