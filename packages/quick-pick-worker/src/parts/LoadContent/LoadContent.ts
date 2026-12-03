import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { CustomQuickPickOptions } from '../CustomQuickPickOptions/CustomQuickPickOptions.ts'
import type { QuickPickState } from '../QuickPickState/QuickPickState.ts'
import * as Assert from '../Assert/Assert.ts'
import * as FilterQuickPickItems from '../FilterQuickPickItems/FilterQuickPickItems.ts'
import * as GetDefaultValue from '../GetDefaultValue/GetDefaultValue.ts'
import * as GetFilterValue from '../GetFilterValue/GetFilterValue.ts'
import * as GetFinalDeltaY from '../GetFinalDeltaY/GetFinalDeltaY.ts'
import * as GetListHeight from '../GetListHeight/GetListHeight.ts'
import * as GetPicks from '../GetPicks/GetPicks.ts'
import * as GetQuickPickFileIcons from '../GetQuickPickFileIcons/GetQuickPickFileIcons.ts'
import * as GetQuickPickPrefix from '../GetQuickPickPrefix/GetQuickPickPrefix.ts'
import * as GetQuickPickProviderId from '../GetQuickPickProviderId/GetQuickPickProviderId.ts'
import * as GetQuickPickSubProviderId from '../GetQuickPickSubProviderId/GetQuickPickSubProviderId.ts'
import * as InputSource from '../InputSource/InputSource.ts'
import * as IsTextInput from '../IsTextInput/IsTextInput.ts'
import * as QuickPickEntryId from '../QuickPickEntryId/QuickPickEntryId.ts'
import * as QuickPickOpenState from '../QuickPickOpenState/QuickPickOpenState.ts'
import * as QuickPickVisibleCallbacks from '../QuickPickVisibleCallbacks/QuickPickVisibleCallbacks.ts'

interface ParsedArgs {
  readonly ignoreFocusOut: boolean
  readonly initialValue: string
  readonly placeholder: string
}

const parseArgs = (subId: number, args: readonly unknown[]): ParsedArgs => {
  if (subId !== QuickPickEntryId.Custom) {
    return {
      ignoreFocusOut: false,
      initialValue: '',
      placeholder: '',
    }
  }
  const last = args.at(-1)
  if (!last || typeof last !== 'object') {
    return {
      ignoreFocusOut: false,
      initialValue: '',
      placeholder: '',
    }
  }
  const options = last as CustomQuickPickOptions
  return {
    ignoreFocusOut: Boolean(options.ignoreFocusOut),
    initialValue: options.initialValue || '',
    placeholder: options.placeholder || '',
  }
}

const getLoadedState = async (state: QuickPickState): Promise<QuickPickState> => {
  const { args, assetDir, fileIconCache, height, itemHeight, maxVisibleItems, platform, uri } = state
  const id = GetQuickPickProviderId.getQuickPickProviderId(uri)
  const value = GetDefaultValue.getDefaultValue(id, uri, args)
  const prefix = GetQuickPickPrefix.getQuickPickPrefix(value)
  const subId = GetQuickPickSubProviderId.getQuickPickSubProviderId(id, prefix)
  const newPicks = await GetPicks.getPicks(subId, value, args, { applicationId: state.applicationId, assetDir, platform })
  Assert.array(newPicks)
  let colorTheme = ''
  if (subId === QuickPickEntryId.ColorTheme) {
    try {
      colorTheme = await RendererWorker.invoke('ColorTheme.getColorTheme')
    } catch {
      // The worker can be released before the renderer endpoint.
    }
  }
  const filterValue = GetFilterValue.getFilterValue(id, subId, value)
  const items = IsTextInput.isTextInput(args)
    ? newPicks
    : FilterQuickPickItems.filterQuickPickItems(newPicks, filterValue, subId === QuickPickEntryId.Commands)
  const focusedIndex =
    subId === QuickPickEntryId.ColorTheme
      ? Math.max(
          items.findIndex((item) => item.label === colorTheme),
          0,
        )
      : 0
  const minLineY = Math.max(Math.min(focusedIndex - maxVisibleItems + 1, items.length - maxVisibleItems), 0)
  const maxLineY = Math.min(minLineY + maxVisibleItems, items.length)
  const sliced = items.slice(minLineY, maxLineY)
  const { icons, newFileIconCache } = await GetQuickPickFileIcons.getQuickPickFileIcons(sliced, fileIconCache)
  const listHeight = GetListHeight.getListHeight(items.length, itemHeight, height)
  const finalDeltaY = GetFinalDeltaY.getFinalDeltaY(listHeight, itemHeight, items.length)
  const parsedArgs = parseArgs(subId, args)
  const finalValue = parsedArgs.initialValue || value
  return {
    ...state,
    args,
    cursorOffset: value.length,
    deltaY: minLineY * itemHeight,
    fileIconCache: newFileIconCache,
    finalDeltaY,
    focused: true,
    focusedIndex,
    icons,
    initial: false,
    inputSource: InputSource.Script,
    items,
    maxLineY,
    minLineY,
    picks: newPicks,
    placeholder: parsedArgs.placeholder,
    providerId: id,
    state: QuickPickOpenState.Finished,
    value: finalValue,
  }
}

export const loadContent = async (state: QuickPickState): Promise<QuickPickState> => {
  const newState = await getLoadedState(state)
  QuickPickVisibleCallbacks.notifyVisible()
  return newState
}

export const loadContentWithContext = async (context: AsyncCommandContext<QuickPickState>): Promise<void> => {
  const state = context.getState()
  const loadedState = await getLoadedState(state)
  await context.updateState((latestState) => ({
    ...latestState,
    cursorOffset: loadedState.cursorOffset,
    deltaY: loadedState.deltaY,
    fileIconCache: loadedState.fileIconCache,
    finalDeltaY: loadedState.finalDeltaY,
    focused: loadedState.focused,
    focusedIndex: loadedState.focusedIndex,
    icons: loadedState.icons,
    initial: loadedState.initial,
    inputSource: loadedState.inputSource,
    items: loadedState.items,
    maxLineY: loadedState.maxLineY,
    minLineY: loadedState.minLineY,
    picks: loadedState.picks,
    placeholder: loadedState.placeholder,
    providerId: loadedState.providerId,
    state: loadedState.state,
    value: loadedState.value,
  }))
  QuickPickVisibleCallbacks.notifyVisible()
}
