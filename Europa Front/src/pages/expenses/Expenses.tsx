import { useEffect, useMemo, useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { CircleDollarSign, Plus, Trash2, X } from 'lucide-react'
import { useTrips } from '../../features/trip/TripContext'
import { expenseService } from '../../services/expenseService'
import { getErrorMessage } from '../../services/apiAxios'
import { formatMoney, formatDate } from '../../utils/format'
import { CATEGORY_LABELS, type Expense, type ExpenseCategory } from '../../types/ExpenseTypes'

const COLORS = ['#f47c48', '#5b7fa3', '#66a58a', '#c08457', '#9b7fb0', '#b0b3bc']

export default function Expenses() {
  const { activeTrip } = useTrips()
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  const load = () => {
    if (!activeTrip) return
    setLoading(true)
    expenseService
      .list(activeTrip.id)
      .then(setExpenses)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [activeTrip])

  const spent = useMemo(() => expenses.reduce((acc, e) => acc + Number(e.amount), 0), [expenses])
  const budget = Number(activeTrip?.budget ?? 0)
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0

  const byCategory = useMemo(() => {
    const map = new Map<ExpenseCategory, number>()
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) ?? 0) + Number(e.amount))
    }
    return Array.from(map.entries()).map(([category, value]) => ({
      name: CATEGORY_LABELS[category],
      value,
    }))
  }, [expenses])

  const remove = async (id: string) => {
    if (!activeTrip) return
    try {
      await expenseService.remove(activeTrip.id, id)
      setExpenses((list) => list.filter((e) => e.id !== id))
    } catch (e) {
      setError(getErrorMessage(e))
    }
  }

  if (!activeTrip) {
    return (
      <div className="page"><header className="page-header"><div><h1>Gastos</h1></div></header>
        <p className="muted-note">Primero creá o seleccioná un viaje en Inicio.</p>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-header">
        <div><span className="eyebrow">Presupuesto del viaje</span><h1>Gastos</h1></div>
        <button className="primary-button compact" onClick={() => setShowForm(true)}>
          <Plus size={17} /> Cargar gasto
        </button>
      </header>

      {error && <div className="auth-error">{error}</div>}

      <section className="budget-card">
        <div><span>Gastado</span><strong>{formatMoney(spent, activeTrip.currency)}</strong></div>
        <div className="budget-progress"><span style={{ width: `${pct}%` }} /></div>
        <div><b>{formatMoney(budget, activeTrip.currency)}</b><span>Presupuesto ({pct}%)</span></div>
      </section>

      <div className="dashboard-columns">
        <section className="panel expense-panel">
          <div className="panel-heading"><h3>Últimos gastos</h3></div>
          {loading ? (
            <p className="muted-note">Cargando…</p>
          ) : expenses.length === 0 ? (
            <p className="muted-note">Todavía no cargaste gastos.</p>
          ) : (
            expenses.map((expense) => (
              <div className="expense-row" key={expense.id}>
                <div className="expense-icon"><CircleDollarSign size={19} /></div>
                <div>
                  <strong>{expense.name}</strong>
                  <span>{expense.city || '—'} · {CATEGORY_LABELS[expense.category]} · {formatDate(expense.date)}</span>
                </div>
                <b>{formatMoney(expense.amount, expense.currency)}</b>
                <button className="remove-button" onClick={() => remove(expense.id)} aria-label="Eliminar">
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </section>

        <section className="panel">
          <div className="panel-heading"><div><span className="eyebrow">Distribución</span><h3>Por categoría</h3></div></div>
          {byCategory.length === 0 ? (
            <p className="muted-note">Sin datos aún.</p>
          ) : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                    {byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => formatMoney(Number(v), activeTrip.currency)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="legend">
                {byCategory.map((c, i) => (
                  <div key={c.name} className="legend-item">
                    <span style={{ background: COLORS[i % COLORS.length] }} />
                    {c.name} · {formatMoney(c.value, activeTrip.currency)}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {showForm && (
        <ExpenseFormModal
          tripId={activeTrip.id}
          currency={activeTrip.currency}
          onClose={() => setShowForm(false)}
          onSaved={(e) => { setExpenses((l) => [e, ...l]); setShowForm(false) }}
        />
      )}
    </div>
  )
}

interface FormProps {
  tripId: string
  currency: string
  onClose: () => void
  onSaved: (expense: Expense) => void
}

function ExpenseFormModal({ tripId, currency, onClose, onSaved }: FormProps) {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<ExpenseCategory>('OTHER')
  const [city, setCity] = useState('')
  const [date, setDate] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const expense = await expenseService.create(tripId, {
        name: name.trim(),
        amount: Number(amount),
        currency,
        category,
        city: city.trim(),
        ...(date ? { date } : {}),
      })
      onSaved(expense)
    } catch (e) {
      setError(getErrorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <form className="modal-card" onSubmit={submit} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-heading">
          <h3>Cargar gasto</h3>
          <button type="button" onClick={onClose}><X size={18} /></button>
        </div>
        <label>Nombre<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Hotel Madrid" required /></label>
        <div className="field-row">
          <label>Importe<input type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="120" required /></label>
          <label>Categoría
            <select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
              {Object.entries(CATEGORY_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="field-row">
          <label>Ciudad<input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Madrid" /></label>
          <label>Fecha<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        </div>

        {error && <div className="auth-error">{error}</div>}
        <button className="primary-button" type="submit" disabled={saving}>
          {saving ? 'Guardando…' : 'Agregar gasto'}
        </button>
      </form>
    </div>
  )
}
