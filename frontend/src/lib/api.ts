import type {
  ApiValidationErrors,
  CheckoutPayload,
  Order,
  Product,
  ProductFormPayload,
  ProductListResponse,
} from '@/types';

function getApiBaseUrl(): string {
  if (typeof window === 'undefined') {
    const internal = process.env.INTERNAL_API_URL?.replace(/\/+$/, '');
    if (internal) return internal;

    const publicUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '');
    if (publicUrl && /^https?:\/\//i.test(publicUrl)) {
      return publicUrl;
    }

    return 'http://127.0.0.1:8000/api';
  }

  return process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || '/api';
}

export class ApiRequestError extends Error {
  status: number;
  errors?: ApiValidationErrors;

  constructor(message: string, status: number, errors?: ApiValidationErrors) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const message =
      payload?.message || `Request failed with status ${response.status}`;
    throw new ApiRequestError(message, response.status, payload?.errors);
  }

  return payload as T;
}

export async function getProducts(params?: {
  search?: string;
  category?: string;
  sort?: string;
}): Promise<ProductListResponse> {
  const query = new URLSearchParams();
  if (params?.search?.trim()) query.set('search', params.search.trim());
  if (params?.category && params.category !== 'all') {
    query.set('category', params.category);
  }
  if (params?.sort) query.set('sort', params.sort);

  const qs = query.toString();
  return request<ProductListResponse>(`/products${qs ? `?${qs}` : ''}`);
}

export async function getProduct(id: number): Promise<{ data: Product }> {
  return request<{ data: Product }>(`/products/${id}`);
}

export async function createProduct(
  data: ProductFormPayload
): Promise<{ message: string; data: Product }> {
  return request<{ message: string; data: Product }>('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateProduct(
  id: number,
  data: ProductFormPayload
): Promise<{ message: string; data: Product }> {
  return request<{ message: string; data: Product }>(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteProduct(id: number): Promise<{ message: string }> {
  return request<{ message: string }>(`/products/${id}`, {
    method: 'DELETE',
  });
}

export async function getOrders(): Promise<{ data: Order[] }> {
  return request<{ data: Order[] }>('/orders');
}

export async function getOrder(id: number): Promise<{ data: Order }> {
  return request<{ data: Order }>(`/orders/${id}`);
}

export async function createOrder(
  payload: CheckoutPayload
): Promise<{ message: string; data: Order }> {
  return request<{ message: string; data: Order }>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
