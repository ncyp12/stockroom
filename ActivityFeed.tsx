'use client'

import { formatRelativeTime } from '@/lib/utils'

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
  activities: Activity[]
}

const actionColors: Record<string, string> = {
  stock_in: 'var(--teal)',
  stock_out: 'var(--amber)',
  item_created: 'var(--indigo)',
  item_updated: 'var(--indigo)',
  item_deleted: 'var(--red)',
  project_created: 'var(--indigo)',
  project_updated: 'var(--indigo)',
  project_deleted: 'var(--red)',
  project_sent_out: 'var(--teal)',
  project_reopened: 'var(--amber)',
  shipment_added: 'var(--amber)',
  shipment_received: 'var(--teal)',
  shipment_cancelled: 'var(--red)',
}

const actionLabels: Record<string, string> = {
  stock_in: 'Stock In',
  stock_out: 'Stock Out',
  item_created: 'Created',
  item_updated: 'Updated',
  item_deleted: 'Deleted',
  project_created: 'New Project',
  project_updated: 'Updated',
  project_deleted: 'Deleted',
  project_sent_out: 'Sent Out',
  project_reopened: 'Reopened',
  shipment_added: 'Shipment',
  shipment_received: 'Received',
  shipment_cancelled: 'Cancelled',
  seed: 'System',
}

export default function ActivityFeed({ activities }: Props) {
  if (activities.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--ink-faint)' }}>
        <div style={{ fontSize: '32px', marginBottom: 10 }}>📋</div>
        <div>No activity yet</div>
      </div>
    )
  }

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
      {activities.map((a, i) => {
        const color = actionColors[a.action] || 'var(--ink-soft)'
        const label = actionLabels[a.action] || a.action
        return (
          <div key={a.id} style={{
            display: 'flex',
            gap: 14,
            padding: '12px 16px',
            borderBottom: i < activities.length - 1 ? '1px solid var(--border)' : 'none',
            alignItems: 'flex-start',
          }}>
            <div style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: color,
              marginTop: 6,
              flexShrink: 0,
            }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 2 }}>
                <span style={{
                  fontFamily: 'Oswald, sans-serif',
                  fontSize: '11px',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color,
                }}>{label}</span>
                <span style={{ fontFamily: 'Oswald, sans-serif', fontSize: '11px', color: 'var(--ink-soft)' }}>{a.userName}</span>
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink)', lineHeight: 1.4 }}>{a.detail}</div>
              <div style={{ fontSize: '11px', color: 'var(--ink-faint)', marginTop: 3 }}>{formatRelativeTime(a.createdAt)}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
