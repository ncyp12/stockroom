'use client'

import { useState } from 'react'
import { ItemWithBalances, formatNumber } from '@/lib/utils'

interface Props {
  item: ItemWithBalances
  mode: 'in' | 'out'
  onClose: () => void
  onSaved: () => void
}

export default function StockModal({ item, mode, onClose, onSaved }: Props) {
  const [qty, setQty] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const delta = mode === 'in' ? Number(qty) : -Number(qty)
    if (isNaN(delta) || delta === 0) {
      setError('Enter a valid quantity')
      setSaving(false)
      return
    }

    try {
      const res = await fetch(`/api/items/${item.id}/stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta, note }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || 'Failed')
      }
      onSaved()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const color = mode === 'in' ? 'var(--teal)' : 'var(--amber)'
  const label = mode === 'in' ? 'Stock In' : 'Stock Out'

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <h2 className="modal-title" style={{ color }}>{label}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontFamily: 'Oswald, sans-serif', fontSize: '13px', color: 'var(--ink-soft)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Item</div>
            <div style={{ fontWeight: 600, color: 'var(--ink)', marginTop: 2 }}>{item.name}</div>
            <div style={{ fontSize: '12px', color: 'var(--ink-soft)', marginTop: 2 }}>Current stock: <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}>{formatNumber(item.stock)}</span></div>
          </div>

          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Quantity</label>
              <input
                className="form-input mono"
                type="number"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                min="0.1"
                step="any"
                required
                autoFocus
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Note (optional)</label>
              <input
                className="form-input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Reason or reference..."
              />
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ background: color }}>
                {saving ? 'Saving…' : `${label} ${qty ? formatNumber(Number(qty)) : ''} units`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
