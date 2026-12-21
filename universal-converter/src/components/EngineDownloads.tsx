import { Button } from '@/components/ui/button'
import { isTauriRuntime } from '@/utils/tauri'
import { openUrl } from '@tauri-apps/plugin-opener'
import { Download, ExternalLink, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/stores/appStore'

const packages = [
  ['imagemagick', 'ImageMagick', 'AVIF, HEIC and SVG · Select magick.exe.', 'https://imagemagick.org/script/download.php#windows'],
  ['media', 'FFmpeg and FFprobe', 'Audio and video · Keep both executables together.', 'https://ffmpeg.org/download.html#build-windows'],
  ['document', 'LibreOffice', 'Office documents · Select program/soffice.com.', 'https://www.libreoffice.org/download/download-libreoffice/'],
  ['archive', '7-Zip', 'Archives · Select 7z.exe.', 'https://www.7-zip.org/download.html'],
  ['pdf', 'qpdf', 'PDF editing · Keep qpdf.exe with its libraries.', 'https://github.com/qpdf/qpdf/releases'],
  ['pdf', 'PDFium', 'Page previews · Select the Windows pdfium.dll.', 'https://github.com/bblanchon/pdfium-binaries/releases'],
  ['ocr', 'Tesseract OCR', 'Text recognition · Follow the Windows instructions.', 'https://tesseract-ocr.github.io/tessdoc/Installation.html'],
  ['ocr', 'OCR languages', 'Save .traineddata files together and select their folder.', 'https://github.com/tesseract-ocr/tessdata_fast'],
] as const

export function EngineDownloads() {
  const dialog = useRef<HTMLDialogElement>(null)
  const navigate = useNavigate()
  const engines = useAppStore(state => state.engines)
  const [error, setError] = useState('')
  const missing = (id: string) => engines.some(e => e.id === id && !e.available)
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => {
        setError('')
        dialog.current?.showModal()
      }}>
        <Download /> Engine downloads
      </Button>
      <dialog ref={dialog} aria-labelledby="downloads-title" className="m-auto w-[min(92vw,38rem)] rounded-2xl border border-border bg-card text-card-foreground shadow-2xl backdrop:bg-black/55 backdrop:backdrop-blur-sm">
        <div className="flex max-h-[85vh] flex-col">
          <header className="p-5">
            <Button size="icon-sm" variant="ghost" className="float-right" aria-label="Close downloads" onClick={() => dialog.current?.close()}><X /></Button>
            <h2 id="downloads-title" className="font-semibold">Engines and resources</h2>
            <p className="mt-1 text-sm text-muted-foreground">Download opens the provider’s page in your browser. Install or extract the Windows package, then set its path in Settings and rescan.</p>
          </header>
          <ul className="divide-y divide-border overflow-y-auto border-y border-border">
            {[...packages].sort(([a], [b]) => Number(missing(b)) - Number(missing(a))).map(([id, name, hint, url]) => (
              <li key={name} className="flex items-center justify-between gap-4 px-5 py-3">
                <div>
                  <p className="text-sm font-medium">{name} {missing(id) && <span className="ml-1 text-xs text-amber-600">Check setup</span>}</p>
                  <p className="text-xs text-muted-foreground">{hint}</p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={'Download options for ' + name} onClick={event => {
                    if (!isTauriRuntime()) return
                    event.preventDefault()
                    setError('')
                    void openUrl(url).catch(() => setError('Could not open the browser. Copy this link: ' + url))
                  }}>Download <ExternalLink /></a>
                </Button>
              </li>
            ))}
          </ul>
          <footer className="p-4 text-right">
            {error && <p role="alert" className="mb-2 select-text break-all text-left text-xs text-destructive">{error}</p>}
            <Button size="sm" onClick={() => {
              dialog.current?.close()
              navigate('/settings#engines')
            }}>Configure engines</Button>
          </footer>
        </div>
      </dialog>
    </>
  )
}
