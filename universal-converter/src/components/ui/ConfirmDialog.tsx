import { Button } from '@/components/ui/button'
import { ConfirmContext, type ConfirmAction, type ConfirmOptions } from '@/components/ui/confirm-dialog-context'
import { AlertTriangle, Info } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react'
import { createPortal } from 'react-dom'

interface PendingConfirmation {
  message: string
  options: ConfirmOptions
  resolve: (confirmed: boolean) => void
}

export function ConfirmDialogProvider({ children }: PropsWithChildren) {
  const [pending, setPending] = useState<PendingConfirmation | null>(null)
  const pendingRef = useRef<PendingConfirmation | null>(null)
  const queuedRef = useRef<PendingConfirmation[]>([])
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const dialogRef = useRef<HTMLElement>(null)

  const confirm = useCallback<ConfirmAction>((message, options = {}) => {
    return new Promise((resolve) => {
      const request = { message, options, resolve }
      if (pendingRef.current) {
        queuedRef.current.push(request)
        return
      }

      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      pendingRef.current = request
      setPending(request)
    })
  }, [])

  const settle = useCallback((confirmed: boolean) => {
    const current = pendingRef.current
    if (!current) return
    current.resolve(confirmed)

    const next = queuedRef.current.shift() ?? null
    pendingRef.current = next
    setPending(next)
  }, [])

  useEffect(() => {
    if (pending) {
      dialogRef.current?.querySelector<HTMLButtonElement>('[data-confirm-cancel]')?.focus()
      return
    }

    previousFocusRef.current?.focus()
    previousFocusRef.current = null
  }, [pending])

  useEffect(
    () => () => {
      pendingRef.current?.resolve(false)
      queuedRef.current.forEach((request) => request.resolve(false))
    },
    [],
  )

  const onDialogKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      settle(false)
      return
    }
    if (event.key !== 'Tab') return

    const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
    if (!buttons?.length) {
      event.preventDefault()
      return
    }
    const first = buttons.item(0)
    const last = buttons.item(buttons.length - 1)
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const value = useCallback<ConfirmAction>(
    (message, options) => confirm(message, options),
    [confirm],
  )

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      {pending
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) settle(false)
              }}
            >
              <section
                ref={dialogRef}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                aria-describedby="confirm-dialog-message"
                tabIndex={-1}
                onKeyDown={onDialogKeyDown}
                className="w-full max-w-md rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xl"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                      pending.options.kind === 'info'
                        ? 'bg-primary/10 text-primary'
                        : 'bg-destructive/10 text-destructive'
                    }`}
                  >
                    {pending.options.kind === 'info' ? (
                      <Info className="size-5" />
                    ) : (
                      <AlertTriangle className="size-5" />
                    )}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <h2 id="confirm-dialog-title" className="text-base font-semibold">
                      {pending.options.title ?? 'Please confirm'}
                    </h2>
                    <p
                      id="confirm-dialog-message"
                      className="mt-1 whitespace-pre-line text-sm text-muted-foreground"
                    >
                      {pending.message}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    data-confirm-cancel
                    onClick={() => settle(false)}
                  >
                    {pending.options.cancelLabel ?? 'Cancel'}
                  </Button>
                  <Button
                    type="button"
                    variant={pending.options.kind === 'info' ? 'default' : 'destructive'}
                    onClick={() => settle(true)}
                  >
                    {pending.options.confirmLabel ?? 'Confirm'}
                  </Button>
                </div>
              </section>
            </div>,
            document.body,
          )
        : null}
    </ConfirmContext.Provider>
  )
}
