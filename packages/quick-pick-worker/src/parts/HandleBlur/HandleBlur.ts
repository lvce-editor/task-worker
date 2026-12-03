import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { CustomQuickPickOptions } from '../CustomQuickPickOptions/CustomQuickPickOptions.ts'
import type { QuickPickState } from '../QuickPickState/QuickPickState.ts'
import * as CloseWidget from '../CloseWidget/CloseWidget.ts'
import * as QuickPickEntryId from '../QuickPickEntryId/QuickPickEntryId.ts'

const getCancelResult = (args: readonly unknown[]): unknown => {
  const last = args.at(-1)
  if (last && typeof last === 'object' && 'mode' in last && last.mode === 'quickPick') {
    return undefined
  }
  return {
    canceled: true,
    inputValue: '',
  }
}

export const handleBlur = async (state: QuickPickState): Promise<QuickPickState> => {
  const { args, providerId } = state
  if (providerId === QuickPickEntryId.Custom) {
    const options = args.at(-1) as CustomQuickPickOptions | undefined
    if (!options?.executeItemCommand) {
      const resolveId = args[2]
      await RendererWorker.invoke('QuickPick.executeCallback', resolveId, getCancelResult(args))
    }
  }
  await CloseWidget.closeWidget(state.uid)
  return state
}
