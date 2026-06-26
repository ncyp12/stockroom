'use client'

import { useState } from 'react'
import { ProjectWithAllocations, formatNumber } from '@/lib/utils'

interface Props {
  project: ProjectWithAllocations
  onEdit: (project: ProjectWithAllocations) => void
  onDelete: (project: ProjectWithAllocations) => void
  onSend: (project: ProjectWithAllocations) => void
  onReopen: (project: ProjectWithAllocations) => void
  onPayment: (project: ProjectWithAllocations) => void
}

const PAYMENT_COLORS: Record<string, { bg: string; color: string; label: string }> = {
  unpaid:  { bg: 'var(--red-soft)',    color: 'var(--red)',    label: 'UNPAID' },
  partial: { bg: 'var(--amber-soft)',  color: 'var(--amber)',  label: 'PARTIAL' },
  paid:    { bg: 'var(--teal-soft)',   color: 'var(--teal)',   label: 'PAID' },
}

function formatRM(n: number) {
  return 'RM ' + n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function ProjectCard({ project, onEdit, onDelete, onSend, onReopen, onPayment }: Props) {
  const [expanded, setExpanded] = useState(false)

  const totalPieces = project.allocations.reduce((s, a) => s + a.qty, 0)
  const isSentOut   = project.fulfill === 'sent_out'
  const isConfirmed = project.confirm === 'confirmed'
  const pmt         = PAYMENT_COLORS[project.paymentStatus] ?? PAYMENT_COLORS.unpaid
  const outstanding = project.paymentTotal - project.paymentReceived
  const needsChase  = isSentOut && project.paymentStatus !== 'paid'

  return (
    <div style={{
      background: 'var(--surface)',
      border: `1px solid ${needsChase ? 'var(--red)' : 'var(--border)'}`,
      borderRadius: 'var(--radius)',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'Oswald, sans-serif', fontWeight: 600, fontSize: '16px', color: 'var(--ink)', marginBottom: 4 }}>
            {project.name}
          </div>
          {project.address && (
            <div style={{ fontSize: '12px', color: 'var(--ink-soft)', marginBottom: 6 }}>{project.address}</div>
          )}
          {/* Status badges */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{
              background: isConfirmed ? 'var(--teal-soft)' : 'var(--indigo-soft)',
              color: isConfirmed ? 'var(--teal)' : 'var(--indigo)',
              borderRadius: 4, padding: '2px 8px', fontSize: '10px',
              fontFamily: 'Oswald, sans-serif', fontWeight: 600,
              letterSpacing: '0.08em', textTransform: 'uppercase',
            }}>{isConfirmed ? 'CONFIRMED' : 'U/C PENDING'}</span>

            <span style={{
              background: isSentOut ? '#F0F0F0' : 'var(--amber-soft)',
              color: isSentOut ? '#666' : 'var(--amber)',
              borderRadius: 4, padding: '2px 8px', fontSize: '10px',
              fontFamily: 'Oswald, sans-serif', fontWeight: 600,
              letterSpacing: '0.08em', textTransform: 'uppercase',
            }}>{isSentOut ? 'SENT OUT' : 'PENDING'}</span>

            {/* Payment badge — always visible */}
            <span style={{
              background: pmt.bg, color: pmt.color,
              borderRadius: 4, padding: '2px 8px', fontSize: '10px',
              fontFamily: 'Oswald, sans-serif', fontWeight: 600,
              letterSpacing: '0.08em', textTransform: 'uppercase',
            }}>💳 {pmt.label}</span>
          </div>
        </div>
      </div>

      {/* Payment detail — shown when sent out and not fully paid */}
      {isSentOut && project.paymentStatus !== 'paid' && (
        <div style={{
          background: 'var(--red-soft)', border: '1px solid #EBB7C1',
          borderRadius: 8, padding: '8px 12px', fontSize: '12px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
            <span style={{ color: '#8A2F42', fontFamily: 'Oswald, sans-serif', fontSize: '10px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Chase Payment
            </span>
            <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color: 'var(--red)', fontSize: '13px' }}>
              {formatRM(outstanding)} outstanding
            </span>
          </div>
          <div style={{ display: 'flex', gap: 16, color: 'var(--ink-soft)', marginTop: 4 }}>
            <span>Received: <b style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--ink)' }}>{formatRM(project.paymentReceived)}</b></span>
            <span>Total: <b style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--ink)' }}>{formatRM(project.paymentTotal)}</b></span>
          </div>
          {project.paymentNotes && (
            <div style={{ marginTop: 4, color: 'var(--ink-soft)', fontStyle: 'italic' }}>{project.paymentNotes}</div>
          )}
        </div>
      )}

      {/* Payment detail — shown when paid */}
      {project.paymentStatus === 'paid' && project.paymentTotal > 0 && (
        <div style={{ fontSize: '12px', color: 'var(--ink-soft)' }}>
          Paid in full: <span style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--teal)', fontWeight: 700 }}>{formatRM(project.paymentTotal)}</span>
          {project.paymentNotes && <span style={{ marginLeft: 8, fontStyle: 'italic' }}>{project.paymentNotes}</span>}
        </div>
      )}

      {/* Allocation summary */}
      <div style={{ fontSize: '12px', color: 'var(--ink-soft)' }}>
        <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color: 'var(--ink)' }}>{project.allocations.length}</span> SKUs ·{' '}
        <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color: 'var(--ink)' }}>{formatNumber(totalPieces)}</span> pieces
      </div>

      {/* Expand allocations */}
      {project.allocations.length > 0 && (
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            textAlign: 'left', color: 'var(--indigo)', fontSize: '12px',
            fontFamily: 'Oswald, sans-serif', letterSpacing: '0.05em',
            textTransform: 'uppercase', padding: 0,
          }}
        >{expanded ? '▲ Hide items' : '▼ Show items'}</button>
      )}

      {expanded && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8 }}>
          {project.allocations.map((a) => (
            <div key={a.id} style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '4px 0', borderBottom: '1px solid var(--border)', fontSize: '13px',
            }}>
              <span style={{ color: 'var(--ink)' }}>{a.item.name}</span>
              <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color: 'var(--ink)' }}>{formatNumber(a.qty)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {!isSentOut && (
          <button onClick={() => onSend(project)} className="btn-sm btn-teal">Mark Sent Out</button>
        )}
        {isSentOut && (
          <button onClick={() => onReopen(project)} className="btn-sm btn-amber">Reopen</button>
        )}
        <button
          onClick={() => onPayment(project)}
          style={{
            padding: '5px 10px', fontSize: '12px', borderRadius: 6, fontWeight: 600, cursor: 'pointer',
            background: project.paymentStatus === 'paid' ? 'var(--teal-soft)' : 'var(--red-soft)',
            color: project.paymentStatus === 'paid' ? 'var(--teal)' : 'var(--red)',
            border: `1px solid ${project.paymentStatus === 'paid' ? 'var(--teal)' : 'var(--red)'}`,
          }}
        >💳 Payment</button>
        <button onClick={() => onEdit(project)} className="btn-sm btn-ghost">Edit</button>
        <button onClick={() => onDelete(project)} className="btn-sm btn-danger">Delete</button>
      </div>
    </div>
  )
}
