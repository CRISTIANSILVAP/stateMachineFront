export const API_URL = 'http://localhost:5000'

type JsonRecord = Record<string, unknown>

interface ApiRequestOptions extends Omit<RequestInit, 'body' | 'headers'> {
  body?: unknown
  headers?: HeadersInit
}

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function tryReadMessage(payload: unknown): string | undefined {
  if (typeof payload === 'string') {
    return payload
  }

  if (isRecord(payload)) {
    const message = payload.message ?? payload.error ?? payload.detail

    if (typeof message === 'string' && message.trim().length > 0) {
      return message
    }
  }

  return undefined
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { body, headers, ...requestOptions } = options

  const requestInit: RequestInit = {
    ...requestOptions,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
  }

  if (body !== undefined) {
    requestInit.body = typeof body === 'string' ? body : JSON.stringify(body)
  }

  const response = await fetch(`${API_URL}${path}`, requestInit)
  const contentType = response.headers.get('content-type') ?? ''

  let payload: unknown = null

  if (response.status !== 204) {
    if (contentType.includes('application/json')) {
      payload = await response.json().catch(() => null)
    } else {
      payload = await response.text().catch(() => '')
    }
  }

  if (!response.ok) {
    throw new Error(tryReadMessage(payload) ?? response.statusText ?? 'Request failed')
  }

  return payload as T
}