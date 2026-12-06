import { createRecord, removeRecord, updateRecord } from './cloud'
import type { Debt, DebtPayment, Transaction } from './types'

export function parseAmountToPaise(value: string): number {
  const amount = Number(value.replace(/,/g, '').trim())
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter an amount greater than zero.')
  return Math.round(amount * 100)
}

export function formatRupees(paise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(paise / 100)
}

export async function addTransaction(transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt' | 'deleted'>) {
  return createRecord('transactions', transaction)
}

export async function updateTransaction(id: string, changes: Partial<Omit<Transaction, 'id' | 'createdAt'>>) {
  return updateRecord('transactions', id, changes)
}

export async function deleteTransaction(id: string) {
  return removeRecord('transactions', id)
}

export async function addDebt(debt: Omit<Debt, 'id' | 'createdAt' | 'updatedAt' | 'deleted'>) {
  return createRecord('debts', debt)
}

export async function updateDebt(id: string, changes: Partial<Omit<Debt, 'id' | 'createdAt'>>) {
  return updateRecord('debts', id, changes)
}

export async function deleteDebt(id: string) {
  return removeRecord('debts', id)
}

export async function addDebtPayment(payment: Omit<DebtPayment, 'id' | 'createdAt' | 'updatedAt' | 'deleted'>) {
  return createRecord('debtPayments', payment)
}

export async function deleteDebtPayment(id: string) {
  return removeRecord('debtPayments', id)
}

/** Outstanding balance owed on a debt after all recorded repayments. */
export function outstandingPaise(debt: Debt, payments: DebtPayment[]): number {
  const paid = payments
    .filter((p) => p.debtId === debt.id && !p.deleted)
    .reduce((sum, p) => sum + p.amountPaise, 0)
  return Math.max(0, debt.amountPaise - paid)
}

export function monthKey(date: string) {
  return date.slice(0, 7)
}

/** Formats an ISO date (YYYY-MM-DD) as DD/MM/YYYY. */
export function formatDateDMY(date: string): string {
  const [year, month, day] = date.slice(0, 10).split('-')
  if (!year || !month || !day) return date
  return `${day}/${month}/${year}`
}
