'use client'

import { ItemWithBalances, getCategory, formatNumber, formatCurrency } from '@/lib/utils'

interface Props {
  item: ItemWithBalances
  onEdit: (item: ItemWithBalances) => void
  onDelete: (item: ItemWithBalances) => void
  onStockIn: (item: ItemWithBalances) => void
  onStockOut: (item: ItemWithBalances) => void
  onAddShipment: (item: ItemWithBalances) => void
  onReceive: (item: ItemWithBalances) => void
}

const statusColors = {
  ok:    { bg: 'var(--teal-soft)',  text: 'var(--teal)',  label: 'OK' },
  watch: { bg: 'var(--amber-soft)', text: 'var(--amber)', label: 'WATCH' },
  crit:  { bg: 'var(--red-soft)',   text: 'var(--red)',   label: 'CRIT' },
}

// Items whose group contains these sub-names get a breakdown label shown in the card name
const LOUNGE_FABRIC_SOURCES: Record<string, string> = {
  'taobao':   'Taobao',
  'xia zong': 'Xia Zong',
  'xia':      'Xia Zong',
}

export default function ItemCard({ item, onEdit, onDelete, onStockIn, onStockOut, onAddShipment, onReceive }: Props) {
  const category = getCategory(item.name, item.group)
  const incoming  = item.incoming || []
  const isLocal   = item.isLocal

  // Detect lounge chair sub-source label
  const nameLower = item.name.toLowerCase()
  let loungeSourceLabel: string | null = null
  if (nameLower.includes('lounge')) {
    for (const [key, label] of Object.entries(LOUNGE_FABRIC_SOURCES)) {
      if (nameLower.includes(key)) { loungeSourceLabel = label; break }
    }
  }

  const borderColor = !isLocal && item.status === 'crit'
    ? 'var(--red)'
    : !isLocal && item.status === 'watch'
    ? 'var(--amber)'
    : 'var(--border)'

  return (
    <div style={{
      background: 'var(--surface)',
      border: `1px solid ${borderColor}`,
      borderRadius: 'var(--radius)',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '15px',
            color: 'var(--ink)', lineHeight: 1.3, marginBottom: 4,
          }}>
            {item.name}
            {loungeSourceLabel && (
              <span style={{ fontSize: '11px', fontWeight: 400, color: 'var(--ink-soft)', marginLeft: 6 }}>
                [{loungeSourceLabel}]
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{
              background: 'var(--surface-alt)', border: '1px solid var(--border)',
              borderRadius: 4, padding: '1px 7px', fontSize: '10px',
              fontFamily: 'Oswald, sans-serif', letterSpacing: '0.05em',
              color: 'var(--ink-soft)', textTransform: 'uppercase',
            }}>{item.group}</span>
            <span style={{
              background: 'var(--indigo-soft)', borderRadius: 4, padding: '1px 7px', fontSize: '10px',
              fontFamily: 'Oswald, sans-serif', letterSpacing: '0.05em',
              color: 'var(--indigo)', textTransform: 'uppercase',
            }}>{category}</span>
            {isLocal && (
              <span style={{
                background: '#EAF4FF', border: '1px solid #90CAF9',
                borderRadius: 4, padding: '1px 7px', fontSize: '10px',
                fontFamily: 'Oswald, sans-serif', letterSpacing: '0.05em',
                color: '#1565C0', textTransform: 'uppercase',
              }}>🇲🇾 Local Buy</span>
            )}
          </div>
        </div>

        {/* Status badge — hidden for local items */}
        {!isLocal && (
          <div style={{
            background: statusColors[item.status].bg,
            color: statusColors[item.status].text,
            borderRadius: 4, padding: '2px 8px', fontSize: '11px',
            fontFamily: 'Oswald, sans-serif', fontWeight: 600,
            letterSpacing: '0.08em', whiteSpace: 'nowrap',
          }}>{statusColors[item.status].label}</div>
        )}
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        {[
          { label: 'On Hand',  value: formatNumber(item.stock) },
          { label: 'Incoming', value: formatNumber(item.incomingTotal) },
          { label: 'Defect',   value: formatNumber(item.defect) },
        ].map(({ label, value }) => (
          <div key={label} style={{
            background: 'var(--surface-alt)', borderRadius: 6, padding: '6px 8px', textAlign: 'center',
          }}>
            <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '16px', fontWeight: 700, color: 'var(--ink)' }}>{value}</div>
            <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: '9px', letterSpacing: '0.08em', color: 'var(--ink-faint)', textTransform: 'uppercase', marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Balance boxes — only for China-sourced items */}
      {!isLocal && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[
            { label: 'vs Confirmed', value: item.balanceConfirmed, st: item.balanceConfirmed < 0 ? 'crit' : 'ok' },
            { label: 'vs All',       value: item.balanceAll,       st: item.status },
          ].map(({ label, value, st }) => (
            <div key={label} style={{
              background: statusColors[st as keyof typeof statusColors].bg,
              borderRadius: 6, padding: '6px 10px', textAlign: 'center',
            }}>
              <div style={{
                fontFamily: 'IBM Plex Mono, monospace', fontSize: '18px', fontWeight: 700,
                color: statusColors[st as keyof typeof statusColors].text,
              }}>{value >= 0 ? '+' : ''}{formatNumber(value)}</div>
              <div style={{
                fontFamily: 'Oswald, sans-serif', fontSize: '9px', letterSpacing: '0.08em',
                color: statusColors[st as keyof typeof statusColors].text,
                opacity: 0.7, textTransform: 'uppercase', marginTop: 2,
              }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Demand info — only for China-sourced */}
      {!isLocal && (
        <div style={{ fontSize: '11px', color: 'var(--ink-soft)', display: 'flex', gap: 12 }}>
          <span>Confirmed demand: <strong style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{formatNumber(item.confirmedDemand)}</strong></span>
          <span>Pending: <strong style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{formatNumber(item.pendingDemand)}</strong></span>
        </div>
      )}

      {/* Pricing */}
      {(item.cost > 0 || item.sell > 0) && (
        <div style={{ fontSize: '11px', color: 'var(--ink-soft)', display: 'flex', gap: 12 }}>
          {item.cost > 0 && <span>Cost: <strong style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{formatCurrency(item.cost)}</strong></span>}
          {item.sell > 0 && <span>Sell: <strong style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{formatCurrency(item.sell)}</strong></span>}
        </div>
      )}

      {/* Incoming shipments */}
      {incoming.length > 0 && (
        <div style={{ background: 'var(--amber-soft)', borderRadius: 6, padding: '6px 10px', fontSize: '11px' }}>
          <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: '10px', letterSpacing: '0.08em', color: 'var(--amber)', textTransform: 'uppercase', marginBottom: 4 }}>
            Incoming Shipments
          </div>
          {incoming.map((s, i) => (
            <div key={i} style={{ color: 'var(--ink-soft)' }}>
              <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600 }}>{s.qty}</span> units — ETA {s.eta}
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        <button onClick={() => onStockIn(item)}    className="btn-sm btn-teal">Stock In</button>
        <button onClick={() => onStockOut(item)}   className="btn-sm btn-amber">Stock Out</button>
        {!isLocal && (
          <button onClick={() => onAddShipment(item)} className="btn-sm btn-indigo">+ Shipment</button>
        )}
        {!isLocal && incoming.length > 0 && (
          <button onClick={() => onReceive(item)} className="btn-sm btn-teal">Receive</button>
        )}
        <button onClick={() => onEdit(item)}   className="btn-sm btn-ghost">Edit</button>
        <button onClick={() => onDelete(item)} className="btn-sm btn-danger">Delete</button>
      </div>
    </div>
  )
}
