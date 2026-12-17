import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { QuickPickState } from '../QuickPickState/QuickPickState.ts'
import * as GetIndex from '../GetIndex/GetIndex.ts'
import * as LoadContent from '../LoadContent/LoadContent.ts'
import * as QuickPickEntryId from '../QuickPickEntryId/QuickPickEntryId.ts'
import { selectIndex } from '../SelectIndex/SelectIndex.ts'
import * as SetValue from '../SetValue/SetValue.ts'

export const handleClickAt = async (state: QuickPickState, x: number, y: number, uri?: string): Promise<QuickPickState> => {
  const { headerHeight, itemHeight, items, providerId, top, value } = state
  if (uri) {
    if (providerId !== QuickPickEntryId.Recent || items.every((item) => item.uri !== uri)) {
      return state
    }
    await RendererWorker.invoke('RecentlyOpened.removeRecentlyOpened', uri)
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- reloads from this snapshot; wrapCommand drops results from older generations
    const next = await LoadContent.loadContent({ ...state, value: '' })
    return value ? SetValue.setValue(next, value) : next
  }
  const index = GetIndex.getIndex(top, headerHeight, itemHeight, y)
  return selectIndex(state, index)
}
