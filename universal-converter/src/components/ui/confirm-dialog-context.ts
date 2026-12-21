import { createContext, useContext } from 'react'

export interface ConfirmOptions {
  title?: string
  kind?: 'info' | 'warning' | 'error'
  confirmLabel?: string
  cancelLabel?: string
}

export type ConfirmAction = (message: string, options?: ConfirmOptions) => Promise<boolean>

export const ConfirmContext = createContext<ConfirmAction | null>(null)

export function useConfirmDialog(): ConfirmAction {
  const confirm = useContext(ConfirmContext)
  if (!confirm) {
    throw new Error('useConfirmDialog must be used within ConfirmDialogProvider')
  }
  return confirm
}
