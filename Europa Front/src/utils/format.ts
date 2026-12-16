// funciones para mostrar fechas y plata

export function formatMoney(amount: number | string, currency = 'EUR'): string {
  const value = typeof amount === 'string' ? Number(amount) : amount
  try {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value)
  } catch {
    return `${currency} ${value}`
  }
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export function formatDate(iso: string): string {
  const d = new Date(iso)
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`
}

export function formatRange(startIso: string, endIso: string): string {
  return `${formatDate(startIso)} — ${formatDate(endIso)}`
}

export function dayNumber(iso: string): string {
  return String(new Date(iso).getDate()).padStart(2, '0')
}

export function monthShort(iso: string): string {
  return MONTHS[new Date(iso).getMonth()].toUpperCase()
}

// cuantos dias faltan (si ya paso da 0)
export function daysUntil(iso: string): number {
  const diff = new Date(iso).getTime() - Date.now()
  return Math.max(0, Math.ceil(diff / 86_400_000))
}

// formato que necesita el input date (YYYY-MM-DD)
export function toInputDate(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10)
}
