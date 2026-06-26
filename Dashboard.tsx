'use client'

import { ItemWithBalances, ProjectWithAllocations, formatCurrency, formatRelativeTime } from '@/lib/utils'

interface Activity {
  id: string
  userName: string
  action: string
  detail: string
  createdAt: string
  item?: { id: string; name: string } | null
  project?: { id: string; name: string } | null
}

interface Props {
  items: ItemWithBalances[]
  projects: ProjectWithAllocations[]
  activities: Activity[]
}

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius)',
      padding: '16px',
    }}>
      <div style={{
        fontFamily: 'Oswald, sans-serif',
        fontSize: '10px',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--ink-soft)',
        marginBottom: 6,
      }}>{label}</div>
      <div style={{
        fontFamily: 'IBM Plex Mono, monospace',
        fontSize: '28px',
        fontWeight: 700,
        color: color || 'var(--ink)',
        lineHeight: 1,
      }}>{value}</div>
      {sub && <div style={{ fontSize: '11px', color: 'var(--ink-faint)', marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

export default function Dashboard({ items, projects, activities }: Props) {
  const totalStockValue = items.reduce((s, i) => s + i.stock * i.cost, 0)
  const critItems = items.filter((i) => i.status === 'crit')
  const watchItems = items.filter((i) => i.status === 'watch')

  const activeConfirmed = projects.filter((p) => p.fulfill === 'pending' && p.confirm === 'confirmed').length
  const activePending   = projects.filter((p) => p.fulfill === 'pending' && p.confirm === 'pending').length
  const sentOut         = projects.filter((p) => p.fulfill === 'sent_out').length
  const chasePayment    = projects.filter((p) => p.fulfill === 'sent_out' && p.paymentStatus !== 'paid').length
  const totalOutstanding = projects
    .filter((p) => p.fulfill === 'sent_out' && p.paymentStatus !== 'paid')
    .reduce((s, p) => s + (p.paymentTotal - p.paymentReceived), 0)

  const recentActivities = activities.slice(0, 10)

  const actionLabels: Record<string, string> = {
    stock_in: 'Stock In',
    stock_out: 'Stock Out',
    item_created: 'Item Created',
    item_updated: 'Item Updated',
    item_deleted: 'Item Deleted',
    project_created: 'Project Created',
    project_updated: 'Project Updated',
    project_deleted: 'Project Deleted',
    project_sent_out: 'Sent Out',
    project_reopened: 'Reopened',
    shipment_added: 'Shipment Added',
    shipment_received: 'Received',
    shipment_cancelled: 'Shipment Cancelled',
    seed: 'System',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {critItems.length > 0 && (
        <div style={{
          background: 'var(--red-soft)',
          border: '1px solid var(--red)',
          borderRadius: 'var(--radius)',
          padding: '12px 16px',
          color: 'var(--red)',
        }}>
          <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '13px', letterSpacing: '0.05em', marginBottom: 6 }}>
            ⚠ CRITICAL STOCK ALERT — {critItems.length} item{critItems.length !== 1 ? 's' : ''} need reordering
          </div>
          <div style={{ fontSize: '12px', color: 'var(--red)' }}>
            {critItems.map((i) => i.name).join(' · ')}
          </div>
        </div>
      )}

      {chasePayment > 0 && (
        <div style={{
          background: 'var(--red-soft)',
          border: '1px solid var(--red)',
          borderRadius: 'var(--radius)',
          padding: '12px 16px',
          color: 'var(--red)',
        }}>
          <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '13px', letterSpacing: '0.05em', marginBottom: 6 }}>
            💳 PAYMENT CHASE — {chasePayment} client{chasePayment !== 1 ? 's' : ''} with outstanding balance
          </div>
          <div style={{ fontSize: '12px' }}>
            {projects
              .filter((p) => p.fulfill === 'sent_out' && p.paymentStatus !== 'paid')
              .map((p) => `${p.name} (RM ${(p.paymentTotal - p.paymentReceived).toLocaleString('en-MY', { minimumFractionDigits: 2 })})`)
              .join(' · ')}
          </div>
        </div>
      )}

      {/* Inventory stats */}
      <div>
        <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-faint)', marginBottom: 10 }}>Inventory</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
          <StatCard label="SKUs Tracked" value={items.length} />
          <StatCard label="Total Stock Value" value={formatCurrency(totalStockValue)} sub="at cost price" />
          <StatCard label="Short on Confirmed" value={critItems.length} color={critItems.length > 0 ? 'var(--red)' : undefined} sub="needs reorder" />
          <StatCard label="Short incl. Pending" value={critItems.length + watchItems.length} color={(critItems.length + watchItems.length) > 0 ? 'var(--amber)' : undefined} sub="watch + crit" />
        </div>
      </div>

      {/* Project stats */}
      <div>
        <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-faint)', marginBottom: 10 }}>Projects</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
          <StatCard label="Active Confirmed" value={activeConfirmed} color={activeConfirmed > 0 ? 'var(--teal)' : undefined} />
          <StatCard label="Active Pending U/C" value={activePending} color={activePending > 0 ? 'var(--indigo)' : undefined} />
          <StatCard label="Sent Out" value={sentOut} />
          <StatCard label="Total Projects" value={projects.length} />
          <StatCard
            label="Chase Payment"
            value={chasePayment}
            color={chasePayment > 0 ? 'var(--red)' : undefined}
            sub={chasePayment > 0 ? `RM ${totalOutstanding.toLocaleString('en-MY', { minimumFractionDigits: 2 })} outstanding` : 'all paid'}
          />
        </div>
      </div>

      {/* Recent activity */}
      <div>
        <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-faint)', marginBottom: 10 }}>Recent Activity</div>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          {recentActivities.length === 0 ? (
            <div style={{ padding: '20px', color: 'var(--ink-faint)', textAlign: 'center' }}>No activity yet</div>
          ) : (
            recentActivities.map((a, i) => (
              <div key={a.id} style={{
                display: 'flex',
                gap: 12,
                padding: '10px 14px',
                borderBottom: i < recentActivities.length - 1 ? '1px solid var(--border)' : 'none',
                alignItems: 'flex-start',
              }}>
                <div style={{
                  background: 'var(--indigo-soft)',
                  color: 'var(--indigo)',
                  borderRadius: 4,
                  padding: '2px 6px',
                  fontSize: '10px',
                  fontFamily: 'Oswald, sans-serif',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  marginTop: 1,
                }}>{actionLabels[a.action] || a.action}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', color: 'var(--ink)' }}>{a.detail}</div>
                  <div style={{ fontSize: '11px', color: 'var(--ink-faint)', marginTop: 2 }}>
                    {a.userName} · {formatRelativeTime(a.createdAt)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
