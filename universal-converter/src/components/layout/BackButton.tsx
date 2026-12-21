import { useEffect } from 'react'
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

  useEffect(() => {
    const main = document.getElementById('main-content')
    if (location.hash === '#engines') document.getElementById('engines')?.scrollIntoView()
    else main?.scrollTo(0, 0)
  }, [location.key, location.hash])

  useEffect(() => {
    const back = (event: KeyboardEvent) => {
      if (!event.altKey || event.key !== 'ArrowLeft') return
      event.preventDefault()
      if (document.querySelector('dialog[open], [aria-modal="true"]')) return
      if (window.history.state?.idx > 0) navigate(-1)
      else if (location.pathname !== '/') navigate('/', { replace: true })
    }
    window.addEventListener('keydown', back)
    return () => window.removeEventListener('keydown', back)
  }, [navigate, location.pathname])

  if (location.pathname === '/' && !window.history.state?.idx) return null

  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/', { replace: true })
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={className ?? 'h-8 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground'}
      onClick={goBack}
      title="Go back (Alt + Left)" aria-label="Go back"
    >
      <ArrowLeft className="size-3.5" />
      Back
    </Button>
  )
}
