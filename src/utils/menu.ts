import type { MenuItem } from '../types'

export function getMenuCategories(items: Pick<MenuItem, 'category'>[]) {
  const categories = new Set(items.map((item) => item.category.trim()).filter(Boolean))
  return ['All', ...Array.from(categories).sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }))]
}
