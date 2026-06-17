// Tiny app-wide toast bus. Screens call showToast(message); a single Toast
// host (mounted in the root layout) subscribes and renders the pill. An optional
// action turns it into an "Undo"-style toast.
export interface ToastAction {
  label: string
  onPress: () => void
}

type Listener = (message: string, action?: ToastAction) => void

const listeners = new Set<Listener>()

export function subscribeToast(fn: Listener): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function showToast(message: string, action?: ToastAction): void {
  for (const fn of listeners) fn(message, action)
}
