export interface ErrorPayload {
  error_code: string;
  message: string;
  request_id: string;
  timestamp: string;
}

const messages: Record<number, string> = {
  400: 'Thông tin chưa hợp lệ. Vui lòng kiểm tra lại tên thuốc, số lượng và ảnh.',
  401: 'Không thể truy cập dịch vụ. Vui lòng kiểm tra cấu hình kết nối.',
  404: 'Không tìm thấy thuốc. Vui lòng tải lại danh sách.',
  409: 'Tồn kho đã thay đổi hoặc có xung đột. Vui lòng tải lại trước khi tiếp tục.',
};

export class ApiError extends Error implements ErrorPayload {
  readonly error_code: string;
  readonly request_id: string;
  readonly timestamp: string;
  constructor(readonly status: number, code: string, message: string, requestId = '', timestamp = new Date().toISOString()) {
    super(message);
    this.name = 'ApiError';
    this.error_code = code;
    this.request_id = requestId;
    this.timestamp = timestamp;
  }
}

export const invalidResponse = () => new ApiError(0, 'INVALID_RESPONSE', 'Dữ liệu nhận được chưa hợp lệ. Vui lòng thử tải lại.');
export const errorMessage = (error: unknown) => error instanceof ApiError ? error.message : 'Có lỗi xảy ra. Vui lòng thử lại.';

function normalizeError(status: number, payload: unknown) {
  const body = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
  const safeToken = (value: unknown) => typeof value === 'string' && /^[\w.:-]{1,120}$/.test(value) ? value : '';
  // Never expose an arbitrary server message: it can contain stack traces, keys or PII.
  return new ApiError(status, safeToken(body.error_code) || 'HTTP_ERROR',
    messages[status] ?? 'Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau.',
    safeToken(body.request_id), typeof body.timestamp === 'string' && Number.isFinite(Date.parse(body.timestamp)) ? body.timestamp : undefined);
}

function configuration() {
  const baseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const apiKey = process.env.EXPO_PUBLIC_API_KEY?.trim();
  try {
    if (!baseUrl || !apiKey) throw new Error();
    const url = new URL(baseUrl);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error();
    return { baseUrl: baseUrl.replace(/\/+$/, ''), apiKey };
  } catch {
    throw new ApiError(0, 'CONFIGURATION_ERROR', 'Chưa cấu hình kết nối dịch vụ. Vui lòng kiểm tra cấu hình ứng dụng.');
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & { json?: unknown; body?: FormData; expectedStatus?: number };

/** @ears .sdd/features/medicine-inventory-ui/SPEC.md#REQ-011 */
export async function apiRequest(path: string, options: RequestOptions = {}): Promise<unknown> {
  const { baseUrl, apiKey } = configuration();
  if (!path.startsWith('/api/') || path.includes('://')) throw invalidResponse();
  const { json, body, expectedStatus, ...init } = options;
  const headers = new Headers(init.headers);
  headers.set('x-api-key', apiKey);
  headers.set('Accept', 'application/json');
  if (body) headers.delete('Content-Type');
  else if (json !== undefined) headers.set('Content-Type', 'application/json');
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, { ...init, headers, redirect: 'error', body: body ?? (json === undefined ? undefined : JSON.stringify(json)) });
  } catch {
    if (init.signal?.aborted) throw new ApiError(0, 'ABORTED', 'Yêu cầu đã được hủy.');
    throw new ApiError(0, 'NETWORK_ERROR', 'Không thể kết nối. Vui lòng kiểm tra mạng rồi thử lại.');
  }
  let payload: unknown;
  try { payload = await response.json(); } catch {
    if (!response.ok) throw normalizeError(response.status, null);
    throw invalidResponse();
  }
  if (!response.ok) throw normalizeError(response.status, payload);
  if (expectedStatus !== undefined && response.status !== expectedStatus) throw invalidResponse();
  return payload;
}
