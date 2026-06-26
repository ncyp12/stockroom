'use client'

import { useState, useEffect } from 'react'
import { ProjectWithAllocations, ItemWithBalances } from '@/lib/utils'

interface Props {
  project?: ProjectWithAllocations | null
  items: ItemWithBalances[]
  onClose: () => void
  onSaved: () => void
}

interface AllocRow {
  itemId: string
  qty: string
}

export default function ProjectModal({ project, items, onClose, onSaved }: Props) {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [confirm, setConfirm] = useState('pending')
  const [allocations, setAllocations] = useState<AllocRow[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Quotation paste state
  const [showPaste, setShowPaste] = useState(false)
  const [quoteText, setQuoteText] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [extractError, setExtractError] = useState('')

  useEffect(() => {
    if (project) {
      setName(project.name)
      setAddress(project.address)
      setConfirm(project.confirm)
      setAllocations(project.allocations.map((a) => ({ itemId: a.itemId, qty: String(a.qty) })))
    }
  }, [project])

  const addRow = () => setAllocations([...allocations, { itemId: '', qty: '' }])
  const removeRow = (i: number) => setAllocations(allocations.filter((_, idx) => idx !== i))
  const updateRow = (i: number, field: 'itemId' | 'qty', value: string) => {
    const next = [...allocations]
    next[i] = { ...next[i], [field]: value }
    setAllocations(next)
  }

  const handleExtract = async () => {
    if (!quoteText.trim()) return
    setExtracting(true)
    setExtractError('')
    try {
      const res = await fetch('/api/extract-quotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: quoteText }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Extraction failed')

      if (data.projectName && !name) setName(data.projectName)
      if (data.address && !address) setAddress(data.address)
      if (data.allocations) {
        const rows: AllocRow[] = Object.entries(data.allocations as Record<string, number>)
          .filter(([, qty]) => qty > 0)
          .map(([itemId, qty]) => ({ itemId, qty: String(qty) }))
        setAllocations(rows)
      }
      setShowPaste(false)
      setQuoteText('')
    } catch (err: any) {
      setExtractError(err.message)
    } finally {
      setExtracting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const validAllocs: Record<string, number> = {}
    allocations.forEach((a) => {
      if (a.itemId && Number(a.qty) > 0) validAllocs[a.itemId] = Number(a.qty)
    })

    try {
      const url = project ? `/api/projects/${project.id}` : '/api/projects'
      const method = project ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, address, confirm, allocations: validAllocs }),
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

  const usedItemIds = new Set(allocations.map((a) => a.itemId))

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{project ? 'Edit Project' : 'Add Project'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body" style={{ overflowY: 'auto', maxHeight: '80vh' }}>
          {error && <div className="error-banner">{error}</div>}

          {/* Quotation paste panel */}
          {!project && (
            <div style={{
              background: 'var(--indigo-soft)',
              border: '1px solid var(--indigo)',
              borderRadius: 8,
              padding: '12px 14px',
              marginBottom: 16,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontFamily: 'Oswald, sans-serif', fontSize: '13px', fontWeight: 600, color: 'var(--indigo)', letterSpacing: '0.05em' }}>
                    AI QUOTATION IMPORT
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--ink-soft)', marginLeft: 10 }}>
                    Paste your quotation text and Claude will extract the items automatically
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPaste(!showPaste)}
                  style={{
                    background: 'var(--indigo)', color: '#fff',
                    border: 'none', borderRadius: 6,
                    padding: '5px 14px', cursor: 'pointer',
                    fontFamily: 'Oswald, sans-serif', fontSize: '12px',
                    letterSpacing: '0.05em', textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {showPaste ? 'Close' : 'Paste Quotation'}
                </button>
              </div>

              {showPaste && (
                <div style={{ marginTop: 12 }}>
                  <textarea
                    value={quoteText}
                    onChange={(e) => setQuoteText(e.target.value)}
                    placeholder="Paste the quotation text here — e.g. copied from a PDF, email, or Word doc…"
                    style={{
                      width: '100%', minHeight: 140,
                      background: 'var(--surface)', border: '1px solid var(--border)',
                      borderRadius: 6, padding: '10px 12px',
                      fontFamily: 'Inter, sans-serif', fontSize: '13px',
                      color: 'var(--ink)', resize: 'vertical',
                      boxSizing: 'border-box',
                    }}
                  />
                  {extractError && (
                    <div style={{ color: 'var(--red)', fontSize: '12px', marginTop: 6 }}>{extractError}</div>
                  )}
                  <button
                    type="button"
                    onClick={handleExtract}
                    disabled={extracting || !quoteText.trim()}
                    style={{
                      marginTop: 8,
                      background: extracting ? 'var(--ink-faint)' : 'var(--indigo)',
                      color: '#fff', border: 'none', borderRadius: 6,
                      padding: '8px 20px', cursor: extracting ? 'not-allowed' : 'pointer',
                      fontFamily: 'Oswald, sans-serif', fontSize: '13px',
                      letterSpacing: '0.05em', textTransform: 'uppercase',
                    }}
                  >
                    {extracting ? 'Extracting…' : 'Extract with AI'}
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Project / Outlet Name</label>
            <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. EON Batu Pahat" />
          </div>

          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full delivery address" />
          </div>

          <div className="form-group">
            <label className="form-label">Confirmation Status</label>
            <select className="form-input" value={confirm} onChange={(e) => setConfirm(e.target.value)}>
              <option value="pending">U/C — Pending</option>
              <option value="confirmed">Confirmed</option>
            </select>
          </div>

          {/* Allocation editor */}
          <div style={{ marginTop: 8 }}>
            <div style={{
              fontFamily: 'Oswald, sans-serif', fontSize: '11px',
              letterSpacing: '0.08em', color: 'var(--ink-soft)',
              textTransform: 'uppercase', marginBottom: 8,
            }}>Item Allocations</div>

            {allocations.map((row, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                <select
                  className="form-input"
                  style={{ flex: 1 }}
                  value={row.itemId}
                  onChange={(e) => updateRow(i, 'itemId', e.target.value)}
                >
                  <option value="">Select item…</option>
                  {items.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                      disabled={usedItemIds.has(item.id) && item.id !== row.itemId}
                    >
                      {item.name}
                    </option>
                  ))}
                </select>
                <input
                  className="form-input mono"
                  style={{ width: 80 }}
                  type="number"
                  value={row.qty}
                  onChange={(e) => updateRow(i, 'qty', e.target.value)}
                  placeholder="Qty"
                  min="0.1"
                  step="any"
                />
                <button
                  type="button"
                  onClick={() => removeRow(i)}
                  style={{ background: 'none', border: 'none', color: 'var(--red)', cursor: 'pointer', fontSize: '18px', lineHeight: 1, padding: '0 4px' }}
                >×</button>
              </div>
            ))}

            <button
              type="button"
              onClick={addRow}
              style={{
                background: 'none', border: '1px dashed var(--border)',
                borderRadius: 6, color: 'var(--indigo)', cursor: 'pointer',
                fontFamily: 'Oswald, sans-serif', fontSize: '12px',
                letterSpacing: '0.05em', textTransform: 'uppercase',
                padding: '7px 14px', width: '100%', marginTop: 4,
              }}
            >+ Add Row</button>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : project ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
