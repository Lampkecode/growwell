import { subscribeToast, showToast } from './toast'

describe('toast bus', () => {
  it('delivers messages to a subscriber and stops after unsubscribe', () => {
    const got: string[] = []
    const unsub = subscribeToast((m) => got.push(m))
    showToast('hello')
    expect(got).toEqual(['hello'])
    unsub()
    showToast('again')
    expect(got).toEqual(['hello'])
  })

  it('delivers to every active subscriber', () => {
    const a: string[] = []
    const b: string[] = []
    const ua = subscribeToast((m) => a.push(m))
    const ub = subscribeToast((m) => b.push(m))
    showToast('x')
    expect(a).toEqual(['x'])
    expect(b).toEqual(['x'])
    ua()
    ub()
  })
})
