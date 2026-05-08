type StateBadgeTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger'

function getTone(state: string): StateBadgeTone {
  const lowerState = state.toLowerCase()

  if (lowerState.includes('cancel') || lowerState.includes('fail')) {
    return 'danger'
  }

  if (
    lowerState.includes('refund') ||
    lowerState.includes('received') ||
    lowerState.includes('success')
  ) {
    return 'success'
  }

  if (lowerState.includes('payment') || lowerState.includes('ship') || lowerState.includes('dispatch')) {
    return 'info'
  }

  if (lowerState.includes('verify') || lowerState.includes('pending') || lowerState.includes('delivery')) {
    return 'warning'
  }

  return 'neutral'
}

interface StateBadgeProps {
  state: string
}

export function StateBadge({ state }: StateBadgeProps) {
  return <span className={`state-badge ${getTone(state)}`}>{state}</span>
}