import { useState } from 'react'
import { OrdersPage } from './pages/OrdersPage'
import { ProductsPage } from './pages/ProductsPage'

function App() {
  const [activeView, setActiveView] = useState<'products' | 'orders'>('products')

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Order Studio</p>
          <h1>Gestión de órdenes, productos y state machine</h1>
          <p className="hero-copy">
            Frontend en React + TypeScript + Vite consumiendo la API REST en
            http://localhost:5000.
          </p>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className={activeView === 'products' ? 'tab active' : 'tab'}
            onClick={() => setActiveView('products')}
          >
            Productos
          </button>
          <button
            type="button"
            className={activeView === 'orders' ? 'tab active' : 'tab'}
            onClick={() => setActiveView('orders')}
          >
            Órdenes
          </button>
        </div>
      </header>

      <main className="main-grid">
        {activeView === 'products' ? <ProductsPage /> : <OrdersPage />}
      </main>
    </div>
  )
}

export default App
