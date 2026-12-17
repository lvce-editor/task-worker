import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { ProtoVisibleItem } from '../ProtoVisibleItem/ProtoVisibleItem.ts'
import type { QuickPickState } from '../QuickPickState/QuickPickState.ts'
import * as Assert from '../Assert/Assert.ts'
import * as CloseWidget from '../CloseWidget/CloseWidget.ts'
import * as GetPick from '../GetPick/GetPick.ts'
import * as GetQuickPickPrefix from '../GetQuickPickPrefix/GetQuickPickPrefix.ts'
import * as GetQuickPickSubProviderId from '../GetQuickPickSubProviderId/GetQuickPickSubProviderId.ts'
import * as LoadContent from '../LoadContent/LoadContent.ts'
import * as QuickPickEntries from '../QuickPickEntries/QuickPickEntries.ts'
import * as QuickPickEntryId from '../QuickPickEntryId/QuickPickEntryId.ts'
import * as QuickPickEntryUri from '../QuickPickEntryUri/QuickPickEntryUri.ts'
import * as QuickPickReturnValue from '../QuickPickReturnValue/QuickPickReturnValue.ts'
import { shouldHide } from '../ShouldHide/ShouldHide.ts'

const createCustomPick = (value: string): ProtoVisibleItem => {
  return {
    description: '',
    direntType: 0,
    fileIcon: '',
    icon: '',
    label: value,
    matches: [],
    uri: '',
  }
}

const shouldCloseBeforeSelect = (subId: number, pick: ProtoVisibleItem): boolean => {
  if (subId === QuickPickEntryId.Recent) {
    return true
  }
  if (subId !== QuickPickEntryId.Commands) {
    return false
  }
  const { id } = pick as ProtoVisibleItem & { readonly id?: unknown }
  return typeof id === 'string' && (id.startsWith('ext.') || id === 'Main.openKeyBindings')
}

export const selectIndex = async (state: QuickPickState, index: number, button = /* left */ 0): Promise<QuickPickState> => {
  const { applicationId, items, minLineY, providerId, uid, value } = state
  const actualIndex = index + minLineY
  const prefix = GetQuickPickPrefix.getQuickPickPrefix(value)
  const subId = GetQuickPickSubProviderId.getQuickPickSubProviderId(providerId, prefix)
  const pick = GetPick.getPick(items, actualIndex) || (subId === QuickPickEntryId.Custom ? createCustomPick(value) : undefined)
  if (!pick) {
    return state
  }
  const fn = QuickPickEntries.getSelect(subId)
  if (shouldCloseBeforeSelect(subId, pick)) {
    await CloseWidget.closeWidget(uid)
    void fn(pick, value, applicationId)
    return state
  }
  // Restore the editor focus before a builtin command opens or focuses another view.
  // Closing afterward can steal that view's focus while the user is already typing.
  const commandId = (pick as ProtoVisibleItem & { readonly id?: string }).id
  const closeBeforeBuiltin =
    subId === QuickPickEntryId.Commands &&
    shouldHide(pick) &&
    commandId !== 'QuickPick.showColorTheme' &&
    commandId !== 'QuickPick.changeLanguageMode'
  if (closeBeforeBuiltin) {
    await CloseWidget.closeWidget(uid)
  }
  const selectPickResult = await fn(pick, value, applicationId)
  Assert.object(selectPickResult)
  Assert.string(selectPickResult.command)
  const { command } = selectPickResult
  switch (command) {
    case QuickPickReturnValue.Hide:
      if (!closeBeforeBuiltin) {
        await CloseWidget.closeWidget(uid)
      }
      if (selectPickResult.itemCommand) {
        await RendererWorker.invoke(selectPickResult.itemCommand, ...(selectPickResult.itemCommandArgs || []))
      }
      return state
    case QuickPickReturnValue.OpenColorTheme:
      return LoadContent.loadContent({
        // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- loads the next picker from this snapshot; wrapCommand drops results from older generations
        ...state,
        args: [],
        uri: QuickPickEntryUri.ColorTheme,
        value: '',
      })
    case QuickPickReturnValue.OpenLanguageMode:
      return LoadContent.loadContent({
        // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- loads the next picker from this snapshot; wrapCommand drops results from older generations
        ...state,
        args: [],
        uri: QuickPickEntryUri.LanguageMode,
        value: '',
      })
    default:
      return state
  }

  // TODO recent picks should be per provider
  // if (!state.recentPickIds.has(pick.id)) {
  //   state.recentPicks.unshift(pick)
  //   state.recentPickIds.add(pick.id)
  // }
  // if (state.recentPicks.length > RECENT_PICKS_MAX_SIZE) {
  //   const last = state.recentPicks.pop()
  //   state.recentPickIds.delete(last.id)
  // }
}
