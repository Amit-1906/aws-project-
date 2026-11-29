/**
 * DRISHTI AWS API Gateway Client
 * Handles authenticated and unauthenticated HTTP communication with Amazon API Gateway.
 * Strict error handling: never silently suppresses failures.
 */

export class AwsApiError extends Error {
  public statusCode: number;
  public errorCode: string;
  public details?: any;

  constructor(statusCode: number, message: string, errorCode: string = 'AWS_API_ERROR', details?: any) {
    super(message);
    this.name = 'AwsApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
  }
}

export interface RequestOptions extends RequestInit {
  requiresAuth?: boolean;
  params?: Record<string, string | number | boolean | undefined>;
}

export class AwsApiClient {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    // Check for Vercel service binding BACKEND_URL in runtime functions, then Vite env VITE_API_BASE_URL, defaulting to /api public path
    const runtimeBindingUrl = typeof process !== 'undefined' && process?.env?.BACKEND_URL ? process.env.BACKEND_URL : undefined;
    this.baseUrl = baseUrl || import.meta.env.VITE_API_BASE_URL || runtimeBindingUrl || '/api';
    // Remove trailing slash
    if (this.baseUrl.endsWith('/')) {
      this.baseUrl = this.baseUrl.slice(0, -1);
    }
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  public setBaseUrl(url: string) {
    this.baseUrl = url.endsWith('/') ? url.slice(0, -1) : url;
  }

  public async request<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { params, requiresAuth = false, ...fetchOptions } = options;

    let url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          searchParams.append(key, String(val));
        }
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += (url.includes('?') ? '&' : '?') + queryString;
      }
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(fetchOptions.headers as Record<string, string> || {})
    };

    // Inject Cognito Authorization Token if available or required
    const token = localStorage.getItem('drishti_cognito_id_token') || sessionStorage.getItem('drishti_cognito_id_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    } else if (requiresAuth) {
      // Check if responder simulation mock header is set
      const isSimulatedResponder = localStorage.getItem('drishti_responder_mode') === 'true';
      if (isSimulatedResponder) {
        headers['X-Mock-Role'] = 'responder';
      }
    }

    let response: Response;
    try {
      response = await fetch(url, {
        ...fetchOptions,
        headers
      });
    } catch (networkError: any) {
      throw new AwsApiError(
        0,
        `Network failure connecting to Amazon API Gateway at ${this.baseUrl}: ${networkError.message}. Ensure AWS API is deployed and reachable.`,
        'NETWORK_CONNECTION_ERROR'
      );
    }

    // Parse response
    let responseBody: any = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        responseBody = await response.json();
      } catch {
        responseBody = null;
      }
    } else {
      responseBody = await response.text();
    }

    if (!response.ok) {
      const errDetail = responseBody?.error || {};
      const message = errDetail.message || responseBody?.message || `AWS API Gateway request failed with status ${response.status} (${response.statusText})`;
      const code = errDetail.code || 'API_GATEWAY_ERROR';
      throw new AwsApiError(response.status, message, code, errDetail.details);
    }

    return responseBody as T;
  }

  public get<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  public post<T = any>(endpoint: string, body?: any, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined
    });
  }

  public patch<T = any>(endpoint: string, body?: any, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined
    });
  }

  public put<T = any>(endpoint: string, body?: any, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined
    });
  }
}

export const awsApiClient = new AwsApiClient();
