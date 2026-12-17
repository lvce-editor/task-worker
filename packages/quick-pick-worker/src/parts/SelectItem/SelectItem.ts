import type { QuickPickState } from '../QuickPickState/QuickPickState.ts'
import * as Assert from '../Assert/Assert.ts'
import * as FindLabelIndex from '../FindLabelIndex/FindLabelIndex.ts'
import { selectIndex } from '../SelectIndex/SelectIndex.ts'

export const selectItem = async (state: QuickPickState, label: string): Promise<QuickPickState> => {
  Assert.string(label)
  const { items } = state
  const index = FindLabelIndex.findLabelIndex(items, label)
  if (index === -1) {
    return state
  }
  return selectIndex(state, index)
}
