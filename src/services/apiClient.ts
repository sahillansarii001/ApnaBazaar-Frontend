import { appEnv } from '@/constants/env';

export class ApiRequestError extends Error {
  readonly statusCode: number;
  readonly errorCode?: string;

  constructor(message: string, statusCode: number, errorCode?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export async function requestJson<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const url = `${appEnv.apiBaseUrl}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const timeoutMs = options.timeoutMs ?? 15000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (networkError) {
    clearTimeout(timer);
    if (networkError instanceof Error && networkError.name === 'AbortError') {
      throw new ApiRequestError(
        'Request timed out. Please check your network connection and retry.',
        0,
        'REQUEST_TIMEOUT'
      );
    }
    const reason = networkError instanceof Error ? networkError.message : 'Network error';
    throw new ApiRequestError(
      `Unable to connect to ${appEnv.apiBaseUrl} (${reason}). Start the backend server and ensure your device is connected to the network.`,
      0,
      'NETWORK_UNREACHABLE'
    );
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const rawText = await response.text().catch(() => 'Request failed');
    let parsedMessage = rawText;
    let errorCode: string | undefined;

    try {
      const parsed = JSON.parse(rawText) as { message?: string; errorCode?: string };
      if (parsed?.message) parsedMessage = parsed.message;
      if (parsed?.errorCode) errorCode = parsed.errorCode;
    } catch {
      // Raw response text retained
    }

    throw new ApiRequestError(
      parsedMessage || `HTTP ${response.status}`,
      response.status,
      errorCode
    );
  }

  return (await response.json()) as T;
}
