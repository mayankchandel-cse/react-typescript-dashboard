import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Status = 'Paid' | 'Pending' | 'Overdue'

interface Invoice {
  id: string
  invoiceNo: string
  customer: string
  item: string
  amount: number
  status: Status
  date: string // YYYY-MM-DD
}

const STORAGE_KEY = 'demo-store-dashboard-invoices-v1'

const seedInvoices: Invoice[] = [
  { id: '1', invoiceNo: 'INV-1001', customer: 'Aarav Sharma', item: 'Wireless Headphones', amount: 2499, status: 'Paid', date: '2026-11-05' },
  { id: '2', invoiceNo: 'INV-1002', customer: 'Priya Patel', item: 'Bluetooth Speaker', amount: 1799, status: 'Pending', date: '2026-11-12' },
  { id: '3', invoiceNo: 'INV-1003', customer: 'Rohan Gupta', item: 'Laptop Stand', amount: 1299, status: 'Paid', date: '2026-11-14' },
  { id: '4', invoiceNo: 'INV-1004', customer: 'Sneha Verma', item: 'Mechanical Keyboard', amount: 3499, status: 'Overdue', date: '2026-11-08' },
  { id: '5', invoiceNo: 'INV-1005', customer: 'Arjun Mehta', item: 'USB-C Hub', amount: 999, status: 'Pending', date: '2026-11-20' },
  { id: '6', invoiceNo: 'INV-1006', customer: 'Kavya Singh', item: 'Webcam HD', amount: 2199, status: 'Paid', date: '2026-11-22' },
  { id: '7', invoiceNo: 'INV-1007', customer: 'Vikram Rao', item: 'Monitor 24-inch', amount: 8999, status: 'Pending', date: '2026-11-25' },
  { id: '8', invoiceNo: 'INV-1008', customer: 'Ananya Iyer', item: 'Mouse Pad XL', amount: 499, status: 'Paid', date: '2026-11-27' },
]

const emptyForm = { invoiceNo: '', customer: '', item: '', amount: '', status: 'Pending' as Status, date: new Date().toISOString().slice(0, 10) }

function loadInvoices(): Invoice[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedInvoices
    const parsed = JSON.parse(raw) as Invoice[]
    return Array.isArray(parsed) ? parsed : seedInvoices
  } catch {
    return seedInvoices
  }
}

function formatINR(n: number): string {
  return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })
}

export default function App() {
  const [invoices, setInvoices] = useState<Invoice[]>(loadInvoices)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | Status>('All')
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>('date-desc')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices))
  }, [invoices])

  const totals = useMemo(() => {
    const paid = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0)
    const outstanding = invoices.filter((i) => i.status !== 'Paid').reduce((s, i) => s + i.amount, 0)
    const overdue = invoices.filter((i) => i.status === 'Overdue').length
    return { paid, outstanding, total: invoices.length, overdue }
  }, [invoices])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = invoices.filter((inv) => {
      const matchesSearch =
        !q ||
        inv.customer.toLowerCase().includes(q) ||
        inv.invoiceNo.toLowerCase().includes(q) ||
        inv.item.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'All' || inv.status === statusFilter
      return matchesSearch && matchesStatus
    })
    return [...list].sort((a, b) => {
      if (sortBy === 'date-desc') return b.date.localeCompare(a.date)
      if (sortBy === 'date-asc') return a.date.localeCompare(b.date)
      if (sortBy === 'amount-desc') return b.amount - a.amount
      return a.amount - b.amount
    })
  }, [invoices, search, statusFilter, sortBy])

  function openAdd() {
    setEditingId(null)
    setForm({ ...emptyForm, invoiceNo: `INV-${1000 + invoices.length + 1}` })
    setFormError('')
    setShowForm(true)
  }

  function openEdit(inv: Invoice) {
    setEditingId(inv.id)
    setForm({ invoiceNo: inv.invoiceNo, customer: inv.customer, item: inv.item, amount: String(inv.amount), status: inv.status, date: inv.date })
    setFormError('')
    setShowForm(true)
  }

  function submitForm(e: React.FormEvent) {
    e.preventDefault()
    const amount = Number(form.amount)
    if (!form.invoiceNo.trim() || !form.customer.trim() || !form.item.trim()) {
      setFormError('Invoice number, customer and item are all required.')
      return
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError('Amount must be a number greater than 0.')
      return
    }
    if (!form.date) {
      setFormError('Date is required.')
      return
    }
    if (editingId) {
      setInvoices((prev) => prev.map((inv) => (inv.id === editingId ? { ...inv, invoiceNo: form.invoiceNo.trim(), customer: form.customer.trim(), item: form.item.trim(), amount, status: form.status, date: form.date } : inv)))
      setNotice(`Invoice ${form.invoiceNo.trim()} updated.`)
    } else {
      const inv: Invoice = { id: crypto.randomUUID(), invoiceNo: form.invoiceNo.trim(), customer: form.customer.trim(), item: form.item.trim(), amount, status: form.status, date: form.date }
      setInvoices((prev) => [inv, ...prev])
      setNotice(`Invoice ${inv.invoiceNo} added.`)
    }
    setShowForm(false)
  }

  function confirmDelete() {
    if (!deleteId) return
    const inv = invoices.find((i) => i.id === deleteId)
    setInvoices((prev) => prev.filter((i) => i.id !== deleteId))
    setNotice(inv ? `Invoice ${inv.invoiceNo} deleted.` : 'Invoice deleted.')
    setDeleteId(null)
  }

  function markPaid(id: string) {
    setInvoices((prev) => prev.map((i) => (i.id === id ? { ...i, status: 'Paid' as Status } : i)))
    setNotice('Invoice marked as Paid.')
  }

  function resetDemo() {
    setInvoices(seedInvoices)
    setSearch('')
    setStatusFilter('All')
    setNotice('Demo data reset.')
  }

  function exportCsv() {
    const header = 'Invoice,Customer,Item,Amount (INR),Status,Date'
    const rows = filtered.map((i) => [i.invoiceNo, `"${i.customer}"`, `"${i.item}"`, i.amount, i.status, i.date].join(','))
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'demo-store-invoices.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Demo Store — Invoice Dashboard</h1>
          <p className="subtitle">Small-business store &amp; invoice tracker &middot; <span className="demo-badge">Demo / sample data</span></p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={exportCsv}>Export CSV</button>
          <button className="btn btn-secondary" onClick={resetDemo}>Reset demo data</button>
          <button className="btn btn-primary" onClick={openAdd}>+ New Invoice</button>
        </div>
      </header>

      {notice && (
        <div className="notice" role="status">
          {notice}
          <button className="notice-close" onClick={() => setNotice('')} aria-label="Dismiss">×</button>
        </div>
      )}

      <section className="stats" aria-label="Totals">
        <div className="stat-card"><span className="stat-label">Total revenue (Paid)</span><strong className="stat-value green">{formatINR(totals.paid)}</strong></div>
        <div className="stat-card"><span className="stat-label">Outstanding (Pending + Overdue)</span><strong className="stat-value amber">{formatINR(totals.outstanding)}</strong></div>
        <div className="stat-card"><span className="stat-label">Total invoices</span><strong className="stat-value">{totals.total}</strong></div>
        <div className="stat-card"><span className="stat-label">Overdue invoices</span><strong className="stat-value red">{totals.overdue}</strong></div>
      </section>

      <section className="toolbar">
        <input
          className="search"
          type="search"
          placeholder="Search by customer, invoice no. or item…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search invoices"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'All' | Status)} aria-label="Filter by status">
          <option value="All">All statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Overdue">Overdue</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} aria-label="Sort invoices">
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Amount: high to low</option>
          <option value="amount-asc">Amount: low to high</option>
        </select>
        <span className="count">{filtered.length} of {invoices.length} shown</span>
      </section>

      <section className="table-wrap">
        {filtered.length === 0 ? (
          <p className="empty">No invoices match your search. Try clearing the filters or add a new invoice.</p>
        ) : (
          <table>
            <thead>
              <tr><th>Invoice</th><th>Customer</th><th>Item</th><th>Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map((inv) => (
                <tr key={inv.id}>
                  <td><strong>{inv.invoiceNo}</strong></td>
                  <td>{inv.customer}</td>
                  <td>{inv.item}</td>
                  <td>{inv.date}</td>
                  <td>{formatINR(inv.amount)}</td>
                  <td><span className={`status status-${inv.status.toLowerCase()}`}>{inv.status}</span></td>
                  <td className="actions">
                    {inv.status !== 'Paid' && <button className="btn btn-small" onClick={() => markPaid(inv.id)}>Mark Paid</button>}
                    <button className="btn btn-small" onClick={() => openEdit(inv)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => setDeleteId(inv.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <footer className="footer">
        All data is generic demo/sample data stored only in your browser (localStorage). No accounts, no server, no real customers.
      </footer>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <form className="modal" onSubmit={submitForm} onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Edit Invoice' : 'New Invoice'}</h2>
            {formError && <p className="error">{formError}</p>}
            <label>Invoice no.<input value={form.invoiceNo} onChange={(e) => setForm({ ...form, invoiceNo: e.target.value })} required /></label>
            <label>Customer<input value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })} placeholder="e.g. Aarav Sharma" required /></label>
            <label>Item / product<input value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} placeholder="e.g. Wireless Headphones" required /></label>
            <label>Amount (₹)<input type="number" min="1" step="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></label>
            <label>Status
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Status })}>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </select>
            </label>
            <label>Date<input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></label>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingId ? 'Save changes' : 'Add invoice'}</button>
            </div>
          </form>
        </div>
      )}

      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Delete this invoice?</h2>
            <p>This cannot be undone. The record will be removed from local storage.</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger-solid" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
