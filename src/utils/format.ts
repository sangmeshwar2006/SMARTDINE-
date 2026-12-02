export const money = (amount: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
export const tableLabel = (value: string) => /^\d+$/.test(value) ? value.padStart(2, '0') : value.replace(/^T/i, '').padStart(2, '0')
export const normalizeSearch = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase()
export const makeSessionId = () => {
  const saved = sessionStorage.getItem('smartdine-session')
  if (saved) return saved
  const id = crypto.randomUUID()
  sessionStorage.setItem('smartdine-session', id)
  return id
}
