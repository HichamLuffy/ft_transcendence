import { createContext, useCallback, useContext, useState } from "react"
import { createPortal } from "react-dom"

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


function ToastViewport() {
  const { toasts, dismissToast } = useContext(ToastContext)!

  return createPortal(
    <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-2 w-4/5 md:max-w-sm">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={() => dismissToast(toast.id)}
        />
      ))}
    </div>,
    document.body
  )
}




function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const styles: Record<ToastType, string> = {
    success: "bg-emerald-500 text-background",
    error: "border-destructive-foreground bg-destructive text-destructive-foreground",
    info: "bg-primary  text-primary-foreground ",
  }

  return (
    <div
      role="status"
      className={`animate-slide-in flex items-center hover:scale-101 transition-transform duration-100 ease-in justify-between gap-3 rounded-xl border p-4 md:p-5 
        text-sm shadow-xs ${styles[toast.type]}`}
    >
      <span className="font-extralight text-lg capitalize">{toast.message}</span>
      <button onClick={onDismiss} className="opacity-60 border bg-black/10 rounded-md h-10 w-10 hover:opacity-100 shrink-0" aria-label="Dismiss">
        ✕
      </button>
    </div>
  )
}
