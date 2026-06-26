'use client'

import { useState } from 'react'
import { ItemWithBalances } from '@/lib/utils'

interface Props {
  item: ItemWithBalances
  mode: 'add' | 'receive'
  onClose: () => void
  onSaved: () => void
}

export default function ShipmentModal({ item, mode, onClose, onSaved }: Props) {
  const [qty, setQty] = useState('')
  const [eta, setEta] = useState('')
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const incoming = item.incoming || []

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const res = await fetch(`/api/items/${item.id}/incoming`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qty: Number(qty), eta }),
      })
      if (!res.ok) throw new Error('Failed to add shipment')
      onSaved()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleReceive = async () => {
    if (selectedIndex === null) {
      setError('Select a shipment to receive')
      return
    }
    setSaving(true)
    setError('')

    try {
      const res = await fetch(`/api/items/${item.id}/receive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ index: selectedIndex }),
      })
      if (!res.ok) throw new Error('Failed to receive')
      onSaved()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = async (index: number) => {
    if (!confirm('Cancel this shipment?')) return
    setSaving(true)

    try {
      const res = await fetch(`/api/items/${item.id}/incoming/${index}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to cancel')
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
      <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <h2 className="modal-title">{mode === 'add' ? 'Add Shipment' : 'Receive Shipment'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 600, color: 'var(--ink)' }}>{item.name}</div>
          </div>

          {error && <div className="error-banner">{error}</div>}

          {mode === 'add' ? (
            <form onSubmit={handleAdd}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input className="form-input mono" type="number" value={qty} onChange={(e) => setQty(e.target.value)} min="1" step="any" required placeholder="0" />
                </div>
                <div className="form-group">
                  <label className="form-label">ETA Date</label>
                  <input className="form-input" type="date" value={eta} onChange={(e) => setEta(e.target.value)} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Add Shipment'}
                </button>
              </div>
            </form>
          ) : (
            <div>
              {incoming.length === 0 ? (
                <p style={{ color: 'var(--ink-soft)', textAlign: 'center', padding: '20px 0' }}>No incoming shipments</p>
              ) : (
                <>
                  <div style={{ marginBottom: 8, fontSize: '12px', color: 'var(--ink-soft)' }}>Select a shipment to receive into stock:</div>
                  {incoming.map((s, i) => (
                    <div key={i} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 6,
                      border: `2px solid ${selectedIndex === i ? 'var(--teal)' : 'var(--border)'}`,
                      background: selectedIndex === i ? 'var(--teal-soft)' : 'var(--surface-alt)',
                      marginBottom: 8,
                      cursor: 'pointer',
                    }} onClick={() => setSelectedIndex(i)}>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}>{s.qty}</span> units — ETA {s.eta}
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleCancel(i) }}
                        style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: '12px', padding: '2px 6px' }}
                        disabled={saving}
                      >Cancel</button>
                    </div>
                  ))}
                  <div className="modal-footer">
                    <button type="button" className="btn btn-ghost" onClick={onClose}>Close</button>
                    <button className="btn btn-primary" onClick={handleReceive} disabled={saving || selectedIndex === null}>
                      {saving ? 'Receiving…' : 'Receive into Stock'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
