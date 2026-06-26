'use client'

import { useState, useEffect } from 'react'
import { ItemWithBalances } from '@/lib/utils'

interface Props {
  item?: ItemWithBalances | null
  onClose: () => void
  onSaved: () => void
}

export default function ItemModal({ item, onClose, onSaved }: Props) {
  const [name, setName] = useState('')
  const [group, setGroup] = useState('')
  const [stock, setStock] = useState('0')
  const [defect, setDefect] = useState('0')
  const [cost, setCost] = useState('0')
  const [sell, setSell] = useState('0')
  const [isLocal, setIsLocal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (item) {
      setName(item.name)
      setGroup(item.group)
      setStock(String(item.stock))
      setDefect(String(item.defect))
      setCost(String(item.cost))
      setSell(String(item.sell))
      setIsLocal(item.isLocal)
    }
  }, [item])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const url = item ? `/api/items/${item.id}` : '/api/items'
      const method = item ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, group, stock: Number(stock), defect: Number(defect), cost: Number(cost), sell: Number(sell), isLocal }),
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
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{item ? 'Edit Item' : 'Add Item'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="error-banner">{error}</div>}

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Item Name</label>
              <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Common Chair Type A" />
            </div>
            <div className="form-group">
              <label className="form-label">Group / Type</label>
              <input className="form-input" value={group} onChange={(e) => setGroup(e.target.value)} required placeholder="e.g. chair, table, stool" />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Stock on Hand</label>
              <input className="form-input mono" type="number" value={stock} onChange={(e) => setStock(e.target.value)} step="any" />
            </div>
            <div className="form-group">
              <label className="form-label">Defect Qty</label>
              <input className="form-input mono" type="number" value={defect} onChange={(e) => setDefect(e.target.value)} step="any" min="0" />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Cost Price ($)</label>
              <input className="form-input mono" type="number" value={cost} onChange={(e) => setCost(e.target.value)} step="0.01" min="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Sell Price ($)</label>
              <input className="form-input mono" type="number" value={sell} onChange={(e) => setSell(e.target.value)} step="0.01" min="0" />
            </div>
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="checkbox" id="isLocal" checked={isLocal}
              onChange={(e) => setIsLocal(e.target.checked)}
              style={{ width: 16, height: 16, cursor: 'pointer' }}
            />
            <label htmlFor="isLocal" style={{ cursor: 'pointer', userSelect: 'none' }}>
              <span style={{ fontFamily: 'Oswald, sans-serif', fontSize: '13px', fontWeight: 600, color: '#1565C0' }}>🇲🇾 Local Buy</span>
              <span style={{ fontSize: '12px', color: 'var(--ink-soft)', marginLeft: 6 }}>— bought on the spot in Malaysia (no stock alert highlighting)</span>
            </label>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : item ? 'Save Changes' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
