import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

/**
 * Returns to the previous page when there is in-app history to go back to,
 * otherwise falls back to the home page. Hidden on the home page itself.
 */
export function BackButton({ className }: { className?: string }) {
  const navigate = useNavigate()
  const location = useLocation()

  if (location.pathname === '/') return null

  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/')
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={className ?? 'h-8 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground'}
      onClick={goBack}
      aria-label="Go back"
    >
      <ArrowLeft className="size-3.5" />
      Back
    </Button>
  )
}
