import { useEffect, useState } from 'react'
import type { Product } from '../types/product'

export interface ProductFormValues {
  name: string
  price: number
  stock: number
}

type ProductFormDraft = {
  name: string
  price: string
  stock: string
}

interface ProductFormProps {
  initialProduct?: Product | null
  onSubmit: (values: ProductFormValues) => Promise<void> | void
  onCancel?: () => void
  busy?: boolean
}

const EMPTY_FORM: ProductFormDraft = {
  name: '',
  price: '',
  stock: '',
}

export function ProductForm({ initialProduct, onSubmit, onCancel, busy = false }: ProductFormProps) {
  const [values, setValues] = useState<ProductFormDraft>(EMPTY_FORM)
  const [error, setError] = useState('')

  useEffect(() => {
    if (initialProduct) {
      setValues({
        name: initialProduct.name,
        price: String(initialProduct.price),
        stock: String(initialProduct.stock),
      })
      setError('')
      return
    }

    setValues(EMPTY_FORM)
    setError('')
  }, [initialProduct])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsedPrice = Number(values.price)
    const parsedStock = Number(values.stock)

    if (!values.name.trim()) {
      setError('El nombre del producto es obligatorio.')
      return
    }

    if (values.price.trim() === '' || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('El precio debe ser mayor o igual a 0.')
      return
    }

    if (values.stock.trim() === '' || !Number.isInteger(parsedStock) || parsedStock < 0) {
      setError('El stock debe ser un entero mayor o igual a 0.')
      return
    }

    setError('')
    await onSubmit({
      name: values.name.trim(),
      price: parsedPrice,
      stock: parsedStock,
    })

    if (!initialProduct) {
      setValues(EMPTY_FORM)
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <div className="panel-header">
        <div>
          <h3>{initialProduct ? 'Editar producto' : 'Nuevo producto'}</h3>
          <p className="meta-text">
            Mantén el inventario actualizado desde este formulario controlado.
          </p>
        </div>

        {initialProduct ? (
          <button type="button" className="button secondary" onClick={onCancel}>
            Cancelar edición
          </button>
        ) : null}
      </div>

      {error ? <div className="feedback error">{error}</div> : null}

      <div className="form-grid vertical">
        <label className="field">
          <span>Nombre</span>
          <input
            className="input"
            value={values.name}
            onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
            placeholder="Laptop Pro"
          />
        </label>

        <label className="field">
          <span>Precio</span>
          <input
            className="input"
            type="number"
            min="0"
            step="0.01"
            value={values.price}
            onChange={(event) => setValues((current) => ({ ...current, price: event.target.value }))}
            placeholder="1500"
          />
        </label>

        <label className="field">
          <span>Stock</span>
          <input
            className="input"
            type="number"
            min="0"
            step="1"
            value={values.stock}
            onChange={(event) => setValues((current) => ({ ...current, stock: event.target.value }))}
            placeholder="8"
          />
        </label>

        <div className="field action-field">
          <button type="submit" className="button" disabled={busy}>
            {busy ? 'Guardando...' : initialProduct ? 'Actualizar producto' : 'Crear producto'}
          </button>
        </div>
      </div>
    </form>
  )
}