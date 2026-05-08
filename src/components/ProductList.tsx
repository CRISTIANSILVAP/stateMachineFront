import type { Product } from '../types/product'
import { StateBadge } from './StateBadge'

interface ProductListProps {
  products: Product[]
  loading?: boolean
  deletingId?: string | null
  onEdit: (product: Product) => void
  onDelete: (productId: string) => void
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value)
}

export function ProductList({
  products,
  loading = false,
  deletingId = null,
  onEdit,
  onDelete,
}: ProductListProps) {
  return (
    <div className="list-card">
      <div className="panel-header">
        <div>
          <h3>Productos</h3>
          <p className="meta-text">Listado CRUD conectado a GET, POST, PUT y DELETE.</p>
        </div>
        <StateBadge state={`${products.length} productos`} />
      </div>

      {loading ? <div className="empty-state">Cargando productos...</div> : null}

      {!loading && products.length === 0 ? (
        <div className="empty-state">No hay productos cargados todavía.</div>
      ) : null}

      {!loading && products.length > 0 ? (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>ID</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>
                    <strong>{product.name}</strong>
                  </td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>{product.stock}</td>
                  <td>
                    <code>{product._id}</code>
                  </td>
                  <td>
                    <div className="inline-actions">
                      <button type="button" className="button secondary" onClick={() => onEdit(product)}>
                        Editar
                      </button>
                      <button
                        type="button"
                        className="button danger"
                        disabled={deletingId === product._id}
                        onClick={() => onDelete(product._id)}
                      >
                        {deletingId === product._id ? 'Eliminando...' : 'Eliminar'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  )
}