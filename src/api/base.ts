const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

/**
 * 生成JSON请求头
 * 未来可以扩展以包含认证令牌等
 */
export function getJsonHeaders(): Record<string, string> {
  return {
    'Content-Type': 'application/json',
  };
}

export function resolveMediaUrl(url: string): string {
  if (!url) return url;

  try {
    return new URL(url, window.location.origin).toString();
  } catch {
    return url;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  body?: Record<string, any> | BodyInit | null; // eslint-disable-line @typescript-eslint/no-explicit-any
}

export async function apiFetch<T>(
  endpoint: string,
  options?: ApiFetchOptions
): Promise<T> {
  let requestOptions: RequestInit;

  // 如果提供了body对象，自动处理JSON序列化和请求头
  if (
    options?.body &&
    typeof options.body === 'object' &&
    !(options.body instanceof FormData) &&
    !(options.body instanceof URLSearchParams) &&
    !(options.body instanceof ReadableStream) &&
    !(options.body instanceof Blob) &&
    typeof options.body !== 'string'
  ) {
    requestOptions = {
      ...options,
      headers: {
        ...getJsonHeaders(),
        ...options.headers,
      },
      body: JSON.stringify(options.body),
    };
  } else {
    requestOptions = { ...options } as RequestInit;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    credentials: options?.credentials ?? 'same-origin',
    ...requestOptions,
  });
  const contentType = response.headers.get('content-type') || '';

  if (!contentType.includes('application/json')) {
    const text = await response.text();
    throw new Error(
      text || `服务器返回了非 JSON 响应（HTTP ${response.status}）`
    );
  }

  const json: ApiResponse<T> = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(
      json.message || `请求失败（HTTP ${response.status || 'unknown'}）`
    );
  }
  return json.data;
}
