// Tiny app-wide toast bus. Screens call showToast(message); a single Toast
// host (mounted in the root layout) subscribes and renders the pill.
type Listener = (message: string) => void

const listeners = new Set<Listener>()

export function subscribeToast(fn: Listener): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function showToast(message: string): void {
  for (const fn of listeners) fn(message)
}
