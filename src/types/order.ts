export const ORDER_EVENT_TYPES = [
  'pendingBiometricalVerification',
  'noVerificationNeeded',
  'paymentFailed',
  'orderCancelled',
  'biometricalVerificationSuccessful',
  'verificationFailed',
  'orderCancelledByUser',
  'paymentSuccessful',
  'preparingShipment',
  'itemDispatched',
  'itemReceivedByCustomer',
  'deliveryIssue',
  'returnInitiatedByCustomer',
  'itemReceivedBack',
  'refundProcessed',
] as const

export type OrderEventType = (typeof ORDER_EVENT_TYPES)[number]

export const ORDER_STATES = [
  'Pending',
  'OnHold',
  'PendingPayment',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Returning',
  'Returned',
  'Cancelled',
  'Refunded',
] as const

export type OrderStateName = (typeof ORDER_STATES)[number]

export const ORDER_STATE_TRANSITIONS: Record<
  OrderStateName,
  readonly { eventType: OrderEventType; nextState: OrderStateName }[]
> = {
  Pending: [
    { eventType: 'pendingBiometricalVerification', nextState: 'OnHold' },
    { eventType: 'noVerificationNeeded', nextState: 'PendingPayment' },
    { eventType: 'paymentFailed', nextState: 'Cancelled' },
    { eventType: 'orderCancelled', nextState: 'Cancelled' },
    { eventType: 'orderCancelledByUser', nextState: 'Cancelled' },
  ],
  OnHold: [
    { eventType: 'biometricalVerificationSuccessful', nextState: 'PendingPayment' },
    { eventType: 'verificationFailed', nextState: 'Cancelled' },
  ],
  PendingPayment: [{ eventType: 'paymentSuccessful', nextState: 'Confirmed' }],
  Confirmed: [{ eventType: 'preparingShipment', nextState: 'Processing' }],
  Processing: [{ eventType: 'itemDispatched', nextState: 'Shipped' }],
  Shipped: [
    { eventType: 'itemReceivedByCustomer', nextState: 'Delivered' },
    { eventType: 'deliveryIssue', nextState: 'OnHold' },
  ],
  Delivered: [{ eventType: 'returnInitiatedByCustomer', nextState: 'Returning' }],
  Returning: [{ eventType: 'itemReceivedBack', nextState: 'Returned' }],
  Returned: [{ eventType: 'refundProcessed', nextState: 'Refunded' }],
  Cancelled: [],
  Refunded: [],
}

const ORDER_EVENT_TRANSITIONS: Record<string, readonly OrderEventType[]> = {
  Pending: [
    'pendingBiometricalVerification',
    'noVerificationNeeded',
    'paymentFailed',
    'orderCancelled',
  ],
  OnHold: ['biometricalVerificationSuccessful', 'verificationFailed'],
  PendingPayment: ['paymentSuccessful'],
  Confirmed: ['preparingShipment'],
  Processing: ['itemDispatched'],
  Shipped: ['itemReceivedByCustomer', 'deliveryIssue'],
  Delivered: ['returnInitiatedByCustomer'],
  Returning: ['itemReceivedBack'],
  Returned: ['refundProcessed'],
}

const USER_CANCELLABLE_ORDER_STATES = new Set<string>([
  'Pending',
  'OnHold',
  'PendingPayment',
  'Confirmed',
  'Processing',
  'Shipped',
  'Returning',
])

export function getAvailableOrderEventTypes(currentState: string): OrderEventType[] {
  const normalizedState = currentState.trim()
  const transitions = ORDER_EVENT_TRANSITIONS[normalizedState] ?? []

  if (!USER_CANCELLABLE_ORDER_STATES.has(normalizedState)) {
    return [...transitions]
  }

  if (transitions.includes('orderCancelledByUser')) {
    return [...transitions]
  }

  return [...transitions, 'orderCancelledByUser']
}

export function getOrderStateIndex(currentState: string): number {
  return ORDER_STATES.indexOf(currentState as OrderStateName)
}

export interface OrderEventRecord {
  eventType?: string
  state?: string
  metadata?: Record<string, unknown> | null
  createdAt?: string
  timestamp?: string
  note?: string
}

export interface Order {
  _id: string
  productIds: string[]
  amount: number
  state: string
  history?: OrderEventRecord[]
  events?: OrderEventRecord[]
  createdAt?: string
  updatedAt?: string
  rawState?: string
}

export interface CreateOrderInput {
  productIds: string[]
  amount: number
}

export interface OrderEventInput {
  eventType: OrderEventType
  metadata?: Record<string, unknown>
}