import { listRecords, replaceAllRaw } from './cloud'
import type { Debt, DebtPayment, Transaction } from './types'

export interface BackupPayload {
  version: 4
  exportedAt: string
  transactions: Transaction[]
  debts: Debt[]
  debtPayments: DebtPayment[]
}

export async function createBackup(): Promise<BackupPayload> {
  const [transactions, debts, debtPayments] = await Promise.all([
    listRecords<Transaction>('transactions'),
    listRecords<Debt>('debts'),
    listRecords<DebtPayment>('debtPayments'),
  ])
  return {
    version: 4,
    exportedAt: new Date().toISOString(),
    transactions,
    debts,
    debtPayments,
  }
}

function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value)
}

export function validateBackup(value: unknown): asserts value is BackupPayload {
  if (!value || typeof value !== 'object' || (value as { version?: unknown }).version !== 4) throw new Error('Unsupported backup format.')
  const backup = value as Partial<BackupPayload>
  if (![backup.transactions, backup.debts, backup.debtPayments].every(isArray)) {
    throw new Error('Backup is missing one or more data collections.')
  }
}

export async function restoreBackup(backup: BackupPayload) {
  validateBackup(backup)
  await Promise.all([
    replaceAllRaw('transactions', backup.transactions),
    replaceAllRaw('debts', backup.debts),
    replaceAllRaw('debtPayments', backup.debtPayments),
  ])
}
