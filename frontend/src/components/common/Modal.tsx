import { cn } from '@/lib/utils';
import { X } from 'lucide-react';
import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'

interface ModalProps {
  children?: React.ReactNode,
  open: boolean,
  onClose: () => void,
  title?: string
  className?: string
}

function Modal({ children, open, onClose, title, className }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = original }
  }, [open])

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key == "Escape") onClose()
    }
    window.addEventListener("keydown", handler)
    return () => {
      window.removeEventListener("keydown", handler)
    }
  }, [open, onClose])

  if (!open) return null;

  return (
    createPortal(
      <div className="fixed inset-0 z-100 flex items-center justify-center md:p-4 ">
        <div
          onClick={onClose}
          className="absolute inset-0 bg-black/50 animate-slide-in"
        />

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? "modal-title" : undefined}
          className={cn("relative z-10 w-full max-w-4xl md:rounded border bg-background p-6  \
            max-md:h-full max-md:w-full animate-slide-in max-h-full overflow-y-auto", className)}
        > 
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={18} />
          </button>

          {title && (
            <h2 id="modal-title" className="text-2xl [overflow-wrap:anywhere] font-bold mb-4 pr-6">
              {title}
            </h2>
          )}

          {children}
        </div>
      </div>,
      document.body
    )
  )
}

export default Modal