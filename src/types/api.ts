export interface ApiResponse<T = unknown> {
  success?: boolean;
  status?: number;
  data?: T;
  message?: string;
  detail?: string;
  errors?: Array<{
    detail?: string;
    message?: string;
    field?: string;
    code?: string;
  }>;
  [key: string]: unknown;
}

export interface PaginatedResponse<T = unknown> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiError {
  message: string;
  detail?: string;
  status?: number;
  errors?: Array<Record<string, unknown>>;
  raw?: unknown;
}
