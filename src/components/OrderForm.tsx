import { useEffect, useState } from 'react'
import { createOrder } from '../services/orderService'
import { getProducts } from '../services/productService'
import type { CreateOrderInput } from '../types/order'
import type { Product } from '../types/product'

type CreateOrderResult = {
  orderId: string
  initialState: string
  rawResponse: unknown
}

function extractOrderId(payload: unknown): string {
  if (typeof payload === 'string') {
    return payload
  }

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>

    const candidates = [record.orderId, record._id, record.id, record.order, record.data]

    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        return candidate
      }

      if (candidate && typeof candidate === 'object') {
        const nested = candidate as Record<string, unknown>
        const nestedId = nested._id ?? nested.id ?? nested.orderId

        if (typeof nestedId === 'string' && nestedId.trim().length > 0) {
          return nestedId
        }
      }
    }
  }

  return ''
}

function extractInitialState(payload: unknown) {
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>
    const candidates = [record.initialState, record.state, record.order, record.data]

    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        return candidate
      }

      if (candidate && typeof candidate === 'object') {
        const nested = candidate as Record<string, unknown>
        const nestedState = nested.initialState ?? nested.state

        if (typeof nestedState === 'string' && nestedState.trim().length > 0) {
          return nestedState
        }
      }
    }
  }

  return 'Pending'
}

function parseProductIds(rawValue: string): string[] {
  return rawValue
    .split(/[\s,]+/)
    .map((value) => value.trim())
    .filter(Boolean)
}

export function OrderForm() {
  const [productIds, setProductIds] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<CreateOrderResult | null>(null)

  useEffect(() => {
    let mounted = true

    getProducts()
      .then((list) => {
        if (!mounted) return
        setProducts(list)
      })
      .catch((err) => {
        if (!mounted) return
        setError(err instanceof Error ? err.message : 'No fue posible cargar productos')
      })
      .finally(() => {
        if (!mounted) return
        setLoadingProducts(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  const selectedIds = parseProductIds(productIds)
  const selectedProducts = products.filter((product) => selectedIds.includes(product._id))
  const amount = selectedProducts.reduce((sum, product) => sum + product.price, 0)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (selectedIds.length === 0) {
      setError('Debes seleccionar al menos un producto.')
      return
    }

    if (amount <= 0) {
      setError('El amount debe ser mayor a 0.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const rawResponse = await createOrder({
        productIds: selectedIds,
        amount,
      } as CreateOrderInput)

      setResult({
        orderId: extractOrderId(rawResponse),
        initialState: extractInitialState(rawResponse),
        rawResponse,
      })
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'No fue posible crear la orden.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <div className="panel-header">
        <div>
          <h3>Create Order Form</h3>
          <p className="meta-text">Selecciona productos por nombre (o pega productIds).</p>
        </div>
      </div>

      {error ? <div className="feedback error">{error}</div> : null}

      <div className="form-grid">
        <label className="field">
          <span>Productos</span>
          {loadingProducts ? (
            <div className="meta-text">Cargando productos...</div>
          ) : (
            <div className="stack-list">
              {products.map((p) => {
                const checked = selectedIds.includes(p._id)

                return (
                  <label key={p._id} className="stack-item" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        const next = checked
                          ? selectedIds.filter((id) => id !== p._id)
                          : [...selectedIds, p._id]

                        setProductIds(next.join(','))
                      }}
                    />
                    <div>
                      <strong style={{ color: 'var(--text-strong)' }}>{p.name || p._id}</strong>
                      <div className="meta-text">Precio: ${p.price.toFixed(2)} — Stock: {p.stock}</div>
                    </div>
                  </label>
                )
              })}
            </div>
          )}
          <p className="meta-text">También puedes pegar productIds separados por coma/espacio.</p>
        </label>

        <label className="field">
          <span>Amount</span>
          <input
            className="input"
            type="number"
            min="0"
            step="0.01"
            value={amount.toFixed(2)}
            readOnly
            placeholder="Se calcula automáticamente"
          />
          <p className="meta-text">Se calcula automáticamente sumando los precios de los productos seleccionados.</p>
        </label>

        <button type="submit" className="button" disabled={loading}>
          {loading ? 'Creando orden...' : 'Crear orden'}
        </button>
      </div>

      {result ? (
        <div className="feedback success">
          <div className="summary-grid">
            <div className="summary-card">
              <span className="meta-text">Order ID</span>
              <strong>{result.orderId || 'No devuelto por la API'}</strong>
            </div>
            <div className="summary-card">
              <span className="meta-text">Estado inicial</span>
              <strong>{result.initialState}</strong>
            </div>
            <div className="summary-card">
              <span className="meta-text">Product IDs enviados</span>
              <strong>{selectedIds.length}</strong>
            </div>
          </div>

          <div style={{ marginTop: '18px' }}>
            <p className="meta-text">Respuesta completa de la API</p>
            <pre className="code-block">{JSON.stringify(result.rawResponse, null, 2)}</pre>
          </div>
        </div>
      ) : null}
    </form>
  )
}