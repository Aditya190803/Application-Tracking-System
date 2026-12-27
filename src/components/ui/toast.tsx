'use client'

import { createContext, ReactNode,useCallback, useContext, useState } from 'react'

import { AlertCircle, CheckCircle, Info, X } from '@/components/ui/icons'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: string
  message: string
  type: ToastType
}

interface ToastContextType {
  toasts: Toast[]
  addToast: (message: string, type?: ToastType) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).substring(2, 9)
    setToasts((prev) => [...prev, { id, message, type }])
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 5000)
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  )
}

function ToastContainer({ toasts, removeToast }: { toasts: Toast[]; removeToast: (id: string) => void }) {
  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  )
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-[#9db8ff]" />,
    error: <X className="w-5 h-5 text-[#ffb394]" />,
    warning: <AlertCircle className="w-5 h-5 text-[#ffb394]" />,
    info: <Info className="w-5 h-5 text-ink-muted" />,
  }

  const backgrounds = {
    success: 'bg-ink border-ink-line',
    error: 'bg-ink border-ink-line',
    warning: 'bg-ink border-ink-line',
    info: 'bg-ink border-ink-line',
  }

  const textColors = {
    success: 'text-ink-foreground',
    error: 'text-ink-foreground',
    warning: 'text-ink-foreground',
    info: 'text-ink-foreground',
  }

  return (
    <div
      className={`
        flex items-center gap-3 px-4 py-3 rounded-lg border
        w-[min(400px,calc(100vw-2rem))] animate-slide-in
        ${backgrounds[toast.type]}
      `}
    >
      <div className="flex-shrink-0">
        {icons[toast.type]}
      </div>
      <p className={`flex-1 text-sm font-semibold ${textColors[toast.type]}`}>
        {toast.message}
      </p>
      <button
        onClick={onClose}
        aria-label="Dismiss"
        className="text-ink-muted hover:text-ink-foreground transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

// Simple hook for direct toast usage without provider (fallback)
export function toast(message: string, type: ToastType = 'info') {
  // For server-side or when provider is not available
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('toast', { detail: { message, type } })
    window.dispatchEvent(event)
  }
}
