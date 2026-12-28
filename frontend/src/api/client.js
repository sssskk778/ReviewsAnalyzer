import { expireSession, getAccessToken } from './auth.js';

const messages = {
  400: 'Проверьте данные запроса.',
  401: 'Войдите в аккаунт, чтобы продолжить.',
  403: 'У вас нет доступа к этим данным.',
  404: 'Запрошенные данные не найдены.',
  409: 'Запрос конфликтует с текущим состоянием данных.',
};

export class ApiError extends Error {
  constructor(message, status = 0, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

export async function request(path, { method = 'GET', body, query, signal, publicRequest = false, image = false } = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== '' && value != null) params.set(key, value);
  }

  const headers = { Accept: image ? 'image/jpeg, image/png, application/json' : 'application/json' };
  const formData = body instanceof FormData;
  if (body !== undefined && !formData) headers['Content-Type'] = 'application/json';
  if (!publicRequest) {
    let token;
    try {
      token = await getAccessToken();
    } catch {
      throw new ApiError('Не удалось обновить сессию Keycloak. Повторите запрос.');
    }
    if (!token) throw new ApiError(messages[401], 401);
    headers.Authorization = `Bearer ${token}`;
  }

  const url = `${import.meta.env.BASE_URL}api${path}${params.size ? '?' + params : ''}`;
  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      signal,
      body: formData ? body : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('Не удалось связаться с сервером. Проверьте подключение и повторите запрос.');
  }
  if (response.status === 401 && !publicRequest) expireSession();
  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') ?? '';
  if (image && response.ok) {
    if (!/^image\/(jpeg|png)(?:;|$)/i.test(contentType)) {
      throw new ApiError('Сервер не вернул изображение профиля.', response.status);
    }
    return response.blob();
  }

  let payload = null;
  if (contentType.includes('json')) {
    try {
      const content = await response.text();
      if (content) payload = JSON.parse(content);
    } catch (error) {
      if (signal?.aborted) throw error;
      if (response.ok) throw new ApiError('Сервер вернул некорректный ответ.', response.status);
    }
  } else if (response.ok && contentType.includes('text/html')) {
    throw new ApiError('API недоступен. Проверьте адрес Spring Boot.', response.status);
  }

  if (!response.ok) {
    throw new ApiError(
        payload?.message || messages[response.status] || `Сервер отклонил запрос (HTTP ${response.status}).`,
        response.status,
        payload?.errors ?? {},
    );
  }
  if (payload == null) throw new ApiError('Сервер вернул пустой ответ.', response.status);
  return payload;
}

export function toPage(payload) {
  const metadata = payload?.page ?? payload;
  if (!Array.isArray(payload?.content) || !Number.isInteger(metadata?.totalPages) || !Number.isInteger(metadata?.size) || metadata.size < 1) {
    throw new ApiError('Сервер вернул некорректную страницу данных.');
  }
  return {
    items: payload.content,
    totalPages: metadata.totalPages,
    size: metadata.size,
  };
}
