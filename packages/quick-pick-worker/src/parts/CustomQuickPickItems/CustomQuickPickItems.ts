import { state } from '../QuickPickEntriesCustom/QuickPickEntriesCustomState.ts'

const idState = {
  value: 0,
}

export const add = (items: readonly unknown[]): number => {
  const nextId = ++idState.value
  const { items: itemsById } = state
  itemsById[nextId] = items
  return nextId
}

export const get = (id: number): readonly unknown[] => {
  const { items: itemsById } = state
  return itemsById[id] || []
}

export const remove = (id: number): void => {
  const { items: itemsById } = state
  delete itemsById[id]
}
