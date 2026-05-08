import { useEffect, useState } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/productService'
import { ProductForm } from '../components/ProductForm'
import { ProductList } from '../components/ProductList'
import type { Product } from '../types/product'

type FeedbackState = {
  kind: 'success' | 'error'
  message: string
}

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [formBusy, setFormBusy] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)
  const [error, setError] = useState('')

  async function loadProducts() {
    setLoading(true)
    setError('')

    try {
      const response = await getProducts()
      setProducts(response)
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : 'No fue posible cargar productos.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void (async () => {
      try {
        const response = await getProducts()
        setProducts(response)
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : 'No fue posible cargar productos.'
        setError(message)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  async function handleSubmit(values: { name: string; price: number; stock: number }) {
    setFormBusy(true)
    setFeedback(null)

    try {
      if (editingProduct) {
        await updateProduct(editingProduct._id, values)
        const msg = 'Producto actualizado correctamente.'
        setFeedback({ kind: 'success', message: msg })
      } else {
        await createProduct(values)
        const msg = 'Producto creado correctamente.'
        setFeedback({ kind: 'success', message: msg })
      }

      setEditingProduct(null)
      await loadProducts()
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : 'No fue posible guardar el producto.'
      setFeedback({
        kind: 'error',
        message,
      })
    } finally {
      setFormBusy(false)
    }
  }

  async function handleDelete(productId: string) {
    setDeletingId(productId)
    setFeedback(null)

    try {
      await deleteProduct(productId)
      const msg = 'Producto eliminado correctamente.'
      setFeedback({ kind: 'success', message: msg })
      await loadProducts()
    } catch (deleteError) {
      const message = deleteError instanceof Error ? deleteError.message : 'No fue posible eliminar el producto.'
      setFeedback({
        kind: 'error',
        message,
      })
    } finally {
      setDeletingId(null)
    }
  }

  
  return (
    <div className="page-shell">
      <section className="page-header">
        <h2>Productos</h2>
        <p>CRUD Productos</p>
      </section>

      {error ? <div className="feedback error">{error}</div> : null}
      {feedback ? <div className={`feedback ${feedback.kind}`}>{feedback.message}</div> : null}

      <div className="section-grid">
        <ProductForm
          initialProduct={editingProduct}
          onSubmit={handleSubmit}
          onCancel={() => setEditingProduct(null)}
          busy={formBusy}
        />

        <ProductList
          products={products}
          loading={loading}
          deletingId={deletingId}
          onEdit={setEditingProduct}
          onDelete={handleDelete}
        />
      </div>
    </div>
  )
}
