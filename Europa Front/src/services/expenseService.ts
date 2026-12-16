import { api, unwrap } from './apiAxios'
import type { ResultDTO } from '../types/common'
import type {
  CreateExpenseData,
  Expense,
  ExpenseSummary,
  UpdateExpenseData,
} from '../types/ExpenseTypes'

export const expenseService = {
  async list(tripId: string): Promise<Expense[]> {
    const res = await api.get<ResultDTO<Expense[]>>(`/trips/${tripId}/expenses`)
    return unwrap(res)
  },

  async summary(tripId: string): Promise<ExpenseSummary[]> {
    const res = await api.get<ResultDTO<ExpenseSummary[]>>(`/trips/${tripId}/expenses/summary`)
    return unwrap(res)
  },

  async create(tripId: string, data: CreateExpenseData): Promise<Expense> {
    const res = await api.post<ResultDTO<Expense>>(`/trips/${tripId}/expenses`, data)
    return unwrap(res)
  },

  async update(tripId: string, id: string, data: UpdateExpenseData): Promise<Expense> {
    const res = await api.patch<ResultDTO<Expense>>(`/trips/${tripId}/expenses/${id}`, data)
    return unwrap(res)
  },

  async remove(tripId: string, id: string): Promise<void> {
    await api.delete<ResultDTO<{ deleted: boolean }>>(`/trips/${tripId}/expenses/${id}`)
  },
}
