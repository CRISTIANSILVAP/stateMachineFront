import { apiRequest } from '../api/client'
import type { CreateOrderInput, Order, OrderEventInput } from '../types/order'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function extractList<T>(payload: unknown, keys: string[]): T[] {
  if (Array.isArray(payload)) {
    return payload as T[]
  }

  if (isRecord(payload)) {
    for (const key of keys) {
      const candidate = payload[key]

      if (Array.isArray(candidate)) {
        return candidate as T[]
      }
    }
  }

  return []
}

function extractEntity<T>(payload: unknown, keys: string[]): T {
  if (isRecord(payload)) {
    for (const key of keys) {
      const candidate = payload[key]

      if (candidate !== undefined) {
        return candidate as T
      }
    }
  }

  return payload as T
}

export async function getOrders(): Promise<Order[]> {
  const payload = await apiRequest<unknown>('/orders')

  return extractList<Order>(payload, ['orders', 'data', 'items', 'results'])
}

export async function getOrderById(id: string): Promise<Order> {
  const payload = await apiRequest<unknown>(`/orders/${id}`)

  return extractEntity<Order>(payload, ['order', 'data'])
}

export async function createOrder(input: CreateOrderInput): Promise<unknown> {
  return apiRequest<unknown>('/orders/create', {
    method: 'POST',
    body: input,
  })
}

export async function sendOrderEvent(
  id: string,
  input: OrderEventInput,
): Promise<unknown> {
  return apiRequest<unknown>(`/orders/${id}/events`, {
    method: 'POST',
    body: input,
  })
}