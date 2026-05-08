import { ORDER_STATE_TRANSITIONS, ORDER_STATES, type OrderStateName } from '../types/order'
import { StateBadge } from './StateBadge'

interface OrderStateDiagramProps {
  currentState: string | null
}

function isKnownState(state: string): state is OrderStateName {
  return (ORDER_STATES as readonly string[]).includes(state)
}

export function OrderStateDiagram({ currentState }: OrderStateDiagramProps) {
  const activeState = currentState && isKnownState(currentState) ? currentState : null
  const activeIndex = activeState ? ORDER_STATES.indexOf(activeState) : -1

  return (
    <section className="panel state-diagram-panel">
      <div className="panel-header">
        <div>
          <h3>State Machine Diagram</h3>
          <p className="meta-text">
            Vista visual del flujo de órdenes. El estado actual se resalta en tiempo real y cada
            nodo muestra sus transiciones válidas.
          </p>
        </div>

        {activeState ? <StateBadge state={activeState} /> : <span className="badge neutral">Sin orden</span>}
      </div>

      {!activeState ? (
        <div className="empty-state">Carga una orden para ver el estado actual resaltado en el diagrama.</div>
      ) : (
        <div className="state-diagram-shell">
          <div className="state-diagram-rail" aria-hidden="true" />

          <div className="state-diagram-grid">
            {ORDER_STATES.map((state, index) => {
              const transitions = ORDER_STATE_TRANSITIONS[state]
              const completed = index < activeIndex
              const isActive = state === activeState
              const isFuture = index > activeIndex

              return (
                <article
                  key={state}
                  className={[
                    'machine-node',
                    completed ? 'completed' : '',
                    isActive ? 'active' : '',
                    isFuture ? 'future' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="machine-node-top">
                    <span className="node-index">{index + 1}</span>
                    <div>
                      <strong>{state}</strong>
                      <small>
                        {isActive
                          ? 'Estado actual'
                          : completed
                            ? 'Ya recorrido'
                            : isFuture
                              ? 'Próximo tramo'
                              : 'Estado final'}
                      </small>
                    </div>
                  </div>

                  <div className="machine-node-body">
                    {transitions.length > 0 ? (
                      <>
                        <span className="node-caption">Transiciones</span>
                        <div className="transition-list">
                          {transitions.map((transition) => (
                            <span key={transition.eventType} className="transition-chip">
                              <strong>{transition.eventType}</strong>
                              <small>{transition.nextState}</small>
                            </span>
                          ))}
                        </div>
                      </>
                    ) : (
                      <span className="node-caption">Estado terminal sin salidas</span>
                    )}
                  </div>
                </article>
              )
            })}
          </div>

          <div className="state-diagram-footer">
            <div className="diagram-summary-card">
              <span className="meta-text">Estado activo</span>
              <strong>{activeState}</strong>
            </div>
            <div className="diagram-summary-card">
              <span className="meta-text">Transiciones válidas</span>
              <strong>{ORDER_STATE_TRANSITIONS[activeState].length}</strong>
            </div>
            <div className="diagram-summary-card">
              <span className="meta-text">Posición en el flujo</span>
              <strong>
                {activeIndex + 1} / {ORDER_STATES.length}
              </strong>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}