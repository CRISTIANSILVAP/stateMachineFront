import { useState } from 'react'
import { OrderForm } from '../components/OrderForm'
import { OrderStateDiagram } from '../components/OrderStateDiagram'
import { OrderViewer } from '../components/OrderViewer'

export function OrdersPage() {
  const [selectedOrderState, setSelectedOrderState] = useState<string | null>(null)

  return (
    <div className="page-shell">
      <section className="page-header">
        <h2>Órdenes</h2>
        <p>
          Crea órdenes y visualiza su evolución en la state machine con eventos válidos y refresco
          automático.
        </p>
      </section>

      <div className="section-grid orders-main-grid">
        <OrderForm />
        <OrderViewer onOrderStateChange={setSelectedOrderState} />
      </div>

      <div className="orders-diagram-grid">
        <OrderStateDiagram currentState={selectedOrderState} />
      </div>
    </div>
  )
}