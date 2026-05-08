import { useCallback, useState } from 'react'
import { getOrderById, sendOrderEvent } from '../services/orderService'
import {
  ORDER_EVENT_TYPES,
  getAvailableOrderEventTypes,
  type OrderEventType,
} from '../types/order'
import { StateBadge } from './StateBadge'
import type { ChangeEvent, KeyboardEvent } from 'react'
import type { Order, OrderEventRecord } from '../types/order'

interface OrderViewerProps {
  onOrderStateChange?: (state: string | null) => void
}

export function OrderViewer({ onOrderStateChange }: OrderViewerProps) {
  const [orderId, setOrderId] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [loadingOrder, setLoadingOrder] = useState(false)
  const [orderError, setOrderError] = useState('')

  const [selectedEvent, setSelectedEvent] = useState<OrderEventType>(ORDER_EVENT_TYPES[0])
  const [eventMetadata, setEventMetadata] = useState('')
  const [sendingEvent, setSendingEvent] = useState(false)
  const [eventError, setEventError] = useState('')
  const [eventSuccess, setEventSuccess] = useState('')
  const availableEvents = order ? getAvailableOrderEventTypes(order.state) : []
  const visibleSelectedEvent = availableEvents.includes(selectedEvent)
    ? selectedEvent
    : availableEvents[0] ?? ''

  const handleLoadOrder = useCallback(async () => {
    if (!orderId.trim()) {
      setOrderError('Ingresa un Order ID.')
      return
    }

    setLoadingOrder(true)
    setOrderError('')
    setOrder(null)
    onOrderStateChange?.(null)

    try {
      const loaded = await getOrderById(orderId)
      setOrder(loaded)
      onOrderStateChange?.(loaded.state)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error cargando la orden.'
      setOrderError(message)
    } finally {
      setLoadingOrder(false)
    }
  }, [orderId, onOrderStateChange])

  const handleSendEvent = useCallback(async () => {
    if (!order || !orderId.trim()) {
      setEventError('Carga una orden primero.')
      return
    }

    setSendingEvent(true)
    setEventError('')
    setEventSuccess('')

    try {
      await sendOrderEvent(orderId, {
        eventType: selectedEvent,
        metadata: eventMetadata ? JSON.parse(eventMetadata) : {},
      })

      setEventSuccess(`Evento ${selectedEvent} enviado.`)
      setEventMetadata('')

      const refreshed = await getOrderById(orderId)
      setOrder(refreshed)
      onOrderStateChange?.(refreshed.state)

      const refreshedEvents = getAvailableOrderEventTypes(refreshed.state)
      setSelectedEvent(refreshedEvents[0] ?? ORDER_EVENT_TYPES[0])
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error enviando el evento.'
      setEventError(message)
    } finally {
      setSendingEvent(false)
    }
  }, [order, orderId, selectedEvent, eventMetadata, onOrderStateChange])

  return (
    <div className="page-shell">
      <section className="page-header">
        <h2>Order State Viewer</h2>
        <p>Busca una orden, revisa su estado y dispara eventos válidos de la state machine.</p>
      </section>

      <div className="section-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Cargar orden</h3>
              <p className="meta-text">Busca una orden por ID.</p>
            </div>
          </div>

          <label className="field">
            <span>Order ID</span>
            <input
              className="input"
              placeholder="Ingresa el Order ID"
              value={orderId}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setOrderId(e.target.value)}
              onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleLoadOrder()}
            />
          </label>

          <button type="button" className="button" onClick={handleLoadOrder} disabled={loadingOrder}>
            {loadingOrder ? 'Cargando...' : 'Cargar'}
          </button>

          {orderError ? <div className="feedback error">{orderError}</div> : null}

          {loadingOrder ? (
            <div className="empty-state">Cargando orden...</div>
          ) : order ? (
            <>
              <div className="meta-grid">
                <div className="meta-card">
                  <span>Estado actual</span>
                  <strong>
                    <StateBadge state={order.state} />
                  </strong>
                </div>
                <div className="meta-card">
                  <span>Amount</span>
                  <strong>{order.amount}</strong>
                </div>
                <div className="meta-card">
                  <span>Productos</span>
                  <strong>{order.productIds?.length || 0}</strong>
                </div>
                <div className="meta-card">
                  <span>ID</span>
                  <strong>{order._id?.slice(0, 8) || 'N/A'}...</strong>
                </div>
              </div>

              {order.productIds && order.productIds.length > 0 ? (
                <div className="stack-item">
                  <strong>Product IDs</strong>
                  <div className="inline-actions" style={{ marginTop: '10px' }}>
                    {order.productIds.map((id) => (
                      <span key={id} className="badge neutral">
                        {id.slice(0, 8)}...
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {(order.history || order.events) ? (
                <div className="stack-item">
                  <strong>Historial de eventos</strong>
                  {(order.history || order.events)?.length === 0 ? (
                    <p className="meta-text">Sin eventos aún.</p>
                  ) : (
                    <div className="stack-list" style={{ marginTop: '12px' }}>
                      {(order.history || order.events)?.map((entry: OrderEventRecord, idx: number) => (
                        <div key={idx} className="event-item">
                          <div className="event-item-header">
                            <strong>{entry.eventType || entry.state || 'Unknown'}</strong>
                            {entry.state ? <StateBadge state={entry.state} /> : null}
                          </div>
                          {entry.note ? <p className="meta-text">{entry.note}</p> : null}
                          {entry.createdAt ? (
                            <p className="meta-text">{new Date(entry.createdAt).toLocaleString('es-ES')}</p>
                          ) : null}
                          {entry.timestamp && !entry.createdAt ? (
                            <p className="meta-text">{new Date(entry.timestamp).toLocaleString('es-ES')}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Enviar evento</h3>
              <p className="meta-text">Dispara un evento en la state machine.</p>
            </div>
          </div>

          <div className="form-grid">
            <label className="field">
              <span>Evento</span>
              <select
                className="select"
                value={visibleSelectedEvent}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setSelectedEvent(e.target.value as (typeof ORDER_EVENT_TYPES)[number])
                }
                disabled={!order || availableEvents.length === 0}
              >
                {!order ? (
                  <option value="">Carga una orden para ver eventos válidos</option>
                ) : availableEvents.length === 0 ? (
                  <option value="">No hay eventos válidos para este estado</option>
                ) : (
                  availableEvents.map((eventType) => (
                    <option key={eventType} value={eventType}>
                      {eventType}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="field">
              <span>Metadata (JSON)</span>
              <input
                className="input"
                placeholder='{"reason": "test"}'
                value={eventMetadata}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setEventMetadata(e.target.value)}
              />
            </label>

            <button type="button" className="button" onClick={handleSendEvent} disabled={sendingEvent}>
              {sendingEvent ? 'Enviando...' : 'Enviar evento'}
            </button>

            {eventError ? <div className="feedback error">{eventError}</div> : null}
            {eventSuccess ? <div className="feedback success">{eventSuccess}</div> : null}
          </div>
        </div>
      </div>
    </div>
  )
}
