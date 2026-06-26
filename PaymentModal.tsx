'use client'

import { useState, useEffect } from 'react'
import { ProjectWithAllocations } from '@/lib/utils'

interface Props {
  project: ProjectWithAllocations
  onClose: () => void
  onSaved: () => void
}

export default function PaymentModal({ project, onClose, onSaved }: Props) {
  const [paymentStatus,   setPaymentStatus]   = useState(project.paymentStatus || 'unpaid')
  const [paymentReceived, setPaymentReceived] = useState(String(project.paymentReceived || 0))
  const [paymentTotal,    setPaymentTotal]    = useState(String(project.paymentTotal || 0))
  const [paymentNotes,    setPaymentNotes]    = useState(project.paymentNotes || '')
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  // Auto-set status based on amounts
  useEffect(() => {
    const recv  = Number(paymentReceived) || 0
    const total = Number(paymentTotal)    || 0
    if (total > 0) {
      if (recv <= 0)         setPaymentStatus('unpaid')
      else if (recv < total) setPaymentStatus('partial')
      else                   setPaymentStatus('paid')
    }
  }, [paymentReceived, paymentTotal])

  const outstanding = (Number(paymentTotal) || 0) - (Number(paymentReceived) || 0)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentStatus,
          paymentReceived: Number(paymentReceived) || 0,
          paymentTotal:    Number(paymentTotal)    || 0,
          paymentNotes,
          // preserve existing fields
          name:        project.name,
          address:     project.address,
          confirm:     project.confirm,
          allocations: project.allocations.map((a) => ({ itemId: a.itemId, qty: a.qty })),
        }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || 'Failed to save')
      }
      onSaved()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <h2 className="modal-title">Payment — {project.name}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="error-banner">{error}</div>}

          {/* Status pill */}
          <div className="form-group">
            <label className="form-label">Payment Status</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['unpaid', 'partial', 'paid'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPaymentStatus(s)}
                  style={{
                    flex: 1, padding: '8px 4px', borderRadius: 8, fontWeight: 700, cursor: 'pointer',
                    fontFamily: 'Oswald, sans-serif', letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '12px',
                    border: paymentStatus === s ? '2px solid currentColor' : '2px solid var(--border)',
                    background: paymentStatus === s
                      ? s === 'paid' ? 'var(--teal-soft)' : s === 'partial' ? 'var(--amber-soft)' : 'var(--red-soft)'
                      : 'var(--surface-alt)',
                    color: paymentStatus === s
                      ? s === 'paid' ? 'var(--teal)' : s === 'partial' ? 'var(--amber)' : 'var(--red)'
                      : 'var(--ink-faint)',
                  }}
                >{s === 'unpaid' ? 'Unpaid' : s === 'partial' ? 'Partial' : 'Paid'}</button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Total Invoice (RM)</label>
              <input
                className="form-input mono"
                type="number" min="0" step="0.01"
                value={paymentTotal}
                onChange={(e) => setPaymentTotal(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Amount Received (RM)</label>
              <input
                className="form-input mono"
                type="number" min="0" step="0.01"
                value={paymentReceived}
                onChange={(e) => setPaymentReceived(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Outstanding summary */}
          {Number(paymentTotal) > 0 && (
            <div style={{
              background: outstanding > 0 ? 'var(--red-soft)' : 'var(--teal-soft)',
              border: `1px solid ${outstanding > 0 ? '#EBB7C1' : 'var(--teal)'}`,
              borderRadius: 8, padding: '10px 14px', marginBottom: 4,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <span style={{ fontSize: '12px', color: 'var(--ink-soft)', fontFamily: 'Oswald, sans-serif', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {outstanding > 0 ? 'Outstanding' : 'Fully Paid ✓'}
              </span>
              <span style={{
                fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, fontSize: '16px',
                color: outstanding > 0 ? 'var(--red)' : 'var(--teal)',
              }}>
                RM {Math.abs(outstanding).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
              </span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Payment Notes</label>
            <input
              className="form-input"
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              placeholder="e.g. 50% deposit paid 12/5/26, balance on delivery"
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
