export type IncomingShipment = { qty: number; eta: string }

export type ItemWithBalances = {
  id: string
  name: string
  group: string
  stock: number
  defect: number
  cost: number
  sell: number
  incoming: IncomingShipment[]
  isLocal: boolean
  createdAt: string
  updatedAt: string
  confirmedDemand: number
  pendingDemand: number
  incomingTotal: number
  balanceConfirmed: number
  balanceAll: number
  status: 'ok' | 'watch' | 'crit'
}

export type ProjectWithAllocations = {
  id: string
  name: string
  address: string
  confirm: string
  fulfill: string
  paymentStatus: string       // "unpaid" | "partial" | "paid"
  paymentReceived: number
  paymentTotal: number
  paymentNotes: string
  createdAt: string
  updatedAt: string
  allocations: {
    id: string
    qty: number
    itemId: string
    item: { id: string; name: string; group: string }
  }[]
}

export function getItemStatus(balanceConfirmed: number, balanceAll: number, isLocal = false): 'ok' | 'watch' | 'crit' {
  if (isLocal) return 'ok'   // local Malaysia items never trigger alerts
  if (balanceConfirmed < 0) return 'crit'
  if (balanceAll < 0) return 'watch'
  return 'ok'
}

export function getCategory(name: string, group: string): string {
  const lower = (name + ' ' + group).toLowerCase()
  if (/chair|stool|sofa/.test(lower)) return 'Seating'
  if (/table/.test(lower)) return 'Tables'
  if (/standee|display/.test(lower)) return 'Display & Signage'
  if (/cabinet|pedestal|rack|desk/.test(lower)) return 'Storage & Desks'
  return 'Other'
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date()
  const d = new Date(date)
  const diff = now.getTime() - d.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return d.toLocaleDateString()
}

export function formatNumber(n: number): string {
  return n % 1 === 0 ? n.toString() : n.toFixed(1)
}

export function formatCurrency(n: number): string {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
