import { createContext, useCallback, useContext, useState } from "react"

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

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 w-4/5  md:max-w-sm">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => dismissToast(toast.id)} />
      ))}
    </div>
  )
}




function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const styles: Record<ToastType, string> = {
    success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600",
    error: "border-destructive/30 bg-destructive/5 text-destructive",
    info: "bg-primary/10 border-primary text-primary ",
  }

  return (
    <div
      role="status"
      className={`animate-slide-in flex items-center justify-between gap-3 rounded-sm border p-2 md:p-4 
        text-sm shadow-xs ${styles[toast.type]}`}
    >
      <span>{toast.message}</span>
      <button onClick={onDismiss} className="opacity-60 hover:opacity-100 shrink-0" aria-label="Dismiss">
        ✕
      </button>
    </div>
  )
}