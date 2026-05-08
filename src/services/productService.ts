import { apiRequest } from '../api/client'
import type { Product, ProductInput } from '../types/product'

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

function normalizeProduct(raw: unknown): Product {
  if (!isRecord(raw)) {
    return raw as Product
  }

  const identifier =
    typeof raw._id === 'string'
      ? raw._id
      : typeof raw.id === 'string'
        ? raw.id
        : typeof raw.productId === 'string'
          ? raw.productId
          : ''

  return {
    _id: identifier,
    id: typeof raw.id === 'string' ? raw.id : identifier,
    productId: typeof raw.productId === 'string' ? raw.productId : identifier,
    name: typeof raw.name === 'string' ? raw.name : '',
    price: typeof raw.price === 'number' ? raw.price : Number(raw.price ?? 0),
    stock: typeof raw.stock === 'number' ? raw.stock : Number(raw.stock ?? 0),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  }
}

export async function getProducts(): Promise<Product[]> {
  const payload = await apiRequest<unknown>('/products')

  return extractList<unknown>(payload, ['products', 'data', 'items', 'results']).map(normalizeProduct)
}

export async function getProductById(id: string): Promise<Product> {
  const payload = await apiRequest<unknown>(`/products/${id}`)

  return normalizeProduct(extractEntity<unknown>(payload, ['product', 'data']))
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const payload = await apiRequest<unknown>('/products/create', {
    method: 'POST',
    body: input,
  })

  return normalizeProduct(extractEntity<unknown>(payload, ['product', 'data']))
}

export async function updateProduct(
  id: string,
  input: Partial<ProductInput>,
): Promise<Product> {
  const payload = await apiRequest<unknown>(`/products/${id}`, {
    method: 'PUT',
    body: input,
  })

  return normalizeProduct(extractEntity<unknown>(payload, ['product', 'data']))
}

export async function deleteProduct(id: string): Promise<void> {
  await apiRequest<void>(`/products/${id}`, {
    method: 'DELETE',
  })
}