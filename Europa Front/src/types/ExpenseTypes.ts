export type ExpenseCategory =
  | 'ACCOMMODATION'
  | 'TRANSPORT'
  | 'FOOD'
  | 'ACTIVITIES'
  | 'SHOPPING'
  | 'OTHER'

export interface Expense {
  id: string
  tripId: string
  name: string
  amount: number | string
  currency: string
  category: ExpenseCategory
  city: string
  date: string
  createdAt: string
  updatedAt: string
}

export interface CreateExpenseData {
  name: string
  amount: number
  currency?: string
  category?: ExpenseCategory
  city?: string
  date?: string
}

export type UpdateExpenseData = Partial<CreateExpenseData>

export interface ExpenseSummary {
  currency: string
  total: number
}

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  ACCOMMODATION: 'Alojamiento',
  TRANSPORT: 'Transporte',
  FOOD: 'Comida',
  ACTIVITIES: 'Actividades',
  SHOPPING: 'Compras',
  OTHER: 'Otros',
}
