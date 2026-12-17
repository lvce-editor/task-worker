import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { ViewletCommand } from '@lvce-editor/constants'
import type { QuickPickState } from '../QuickPickState/QuickPickState.ts'
import * as CreateQuickPickViewModel from '../CreateQuickPickViewModel/CreateQuickPickViewModel.ts'
import * as GetQuickPickInputAriaLabel from '../GetQuickPickInputAriaLabel/GetQuickPickInputAriaLabel.ts'
import * as GetQuickPickVirtualDom from '../GetQuickPickVirtualDom/GetQuickPickVirtualDom.ts'
import * as IsTextInput from '../IsTextInput/IsTextInput.ts'

export const renderItemsDom = (state: QuickPickState): readonly VirtualDomNode[] => {
  const { args, initial, placeholder, providerId, value } = state
  if (initial) {
    return []
  }
  const { scrollBarHeight, scrollBarTop, visibleItems } = CreateQuickPickViewModel.createQuickPickViewModel(state, state)
  const inputAriaLabel = GetQuickPickInputAriaLabel.getQuickPickInputAriaLabel(providerId, value, placeholder)
  return GetQuickPickVirtualDom.getQuickPickVirtualDom(
    visibleItems,
    scrollBarHeight,
    scrollBarTop,
    placeholder,
    inputAriaLabel,
    IsTextInput.isTextInput(args),
  )
}

export const renderItems = (_oldState: QuickPickState, newState: QuickPickState): readonly unknown[] => {
  const dom = renderItemsDom(newState)
  return [ViewletCommand.SetDom2, dom]
}
