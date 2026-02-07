export const messageMetrics = [
  'recipients',
  'opened',
  'notOpened',
  'clicked',
  'notClicked',
  'failures',
] as const

export type MessageMetricsType = (typeof messageMetrics)[number]

export interface Contact {
  name: string
  email: string
  sentAt: string
  openedAt?: string
  clickedAt?: string
}

export interface Metric {
  count: number
  contacts: Contact[]
}

export interface MessageMetricsData {
  total: number
  tabs: Record<MessageMetricsType, Metric>
}
