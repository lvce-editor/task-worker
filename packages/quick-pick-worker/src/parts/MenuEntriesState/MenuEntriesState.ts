import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { QuickPickCommand } from '../QuickPickCommand/QuickPickCommand.ts'

interface MenuEntriesState {
  menuEntries: readonly QuickPickCommand[]
}

const state: MenuEntriesState = {
  menuEntries: [],
}

export const getAll = async (): Promise<readonly QuickPickCommand[]> => {
  try {
    const entries = await RendererWorker.invoke('Layout.getAllQuickPickMenuEntries')
    return entries || []
  } catch {
    // ignore
  }
  const { menuEntries } = state
  return menuEntries
}

export const add = (menuEntries: readonly QuickPickCommand[]): void => {
  const { menuEntries: existingMenuEntries } = state
  state.menuEntries = [...existingMenuEntries, ...menuEntries]
}

export const clear = (): void => {
  state.menuEntries = []
}
