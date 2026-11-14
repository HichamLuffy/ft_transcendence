import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { CircleAlert, CircleCheck, Info, X, type LucideIcon } from "lucide-react"

type ToastType = "success" | "error" | "info"

interface Toast {
    id: string
    message: string
    type: ToastType
}

interface ToastContextType {
    toasts: Toast[]
    showToast: (message: string, type?: ToastType) => void
    dismissToast: (id: string) => void
}


const ToastContext = createContext<ToastContextType|undefined>(undefined)

export function ToastProvider({children}: {children: React.ReactNode}){

    const [toasts, setToasts] = useState<Toast[]>([])

    const dismissToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, [])


    const showToast = useCallback((message: string, type: ToastType = "info") => {
        const id = crypto.randomUUID()

        setToasts((prev) => {
          const new_toasts = [...prev, {id, message, type}]
          return new_toasts.length > 5 ? new_toasts.slice(new_toasts.length - 5): new_toasts
          // return 
        })

        setTimeout(() => dismissToast(id), 4000)
    } ,[dismissToast])

    return(
        <ToastContext.Provider value={{toasts, showToast, dismissToast}}>
            {children}
            <ToastViewport />
        </ToastContext.Provider>
    )
}


export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be used within a ToastProvider")
  return ctx
}

const DURATION = 4000
const EXIT_MS = 200

function ToastViewport() {
  const { toasts, dismissToast } = useContext(ToastContext)!

  return createPortal(
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-4 right-4 left-4 z-[9999] flex flex-col items-end gap-2.5 sm:top-6 sm:right-6 sm:left-auto"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
      ))}
    </div>,
    document.body
  )
}

const config: Record<ToastType, { accent: string; iconBg: string; icon: LucideIcon }> = {
  success: { accent: "text-emerald-500", iconBg: "bg-emerald-500/15", icon: CircleCheck },
  error: { accent: "text-red-500", iconBg: "bg-red-500/15", icon: CircleAlert },
  info: { accent: "text-sky-500", iconBg: "bg-sky-500/15", icon: Info },
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const [visible, setVisible] = useState(false)
  const c = config[toast.type]
  const Icon = c.icon

  // slide out, then remove
  const close = useCallback(() => {
    setVisible(false)
    setTimeout(onDismiss, EXIT_MS)
  }, [onDismiss])

  // slide in on mount, auto-close after DURATION
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true))
    const timer = setTimeout(close, DURATION)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [close])

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-border bg-background p-4 text-foreground shadow-xs transition-all duration-200 ease-out sm:w-96 ${
        visible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
    >
      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${c.iconBg} ${c.accent}`}>
        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>

      <p className="min-w-0 flex-1 self-center text-sm leading-snug break-words">{toast.message}</p>

      <button
        onClick={close}
        aria-label="Dismiss notification"
        className="-mt-1 -mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}