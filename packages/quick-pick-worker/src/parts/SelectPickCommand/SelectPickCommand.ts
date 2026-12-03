import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { ProtoVisibleItem } from '../ProtoVisibleItem/ProtoVisibleItem.ts'
import type { SelectPickResult } from '../SelectPickRresult/SelectPickResult.ts'
import * as ErrorHandling from '../ErrorHandling/ErrorHandling.ts'
import * as QuickPickReturnValue from '../QuickPickReturnValue/QuickPickReturnValue.ts'
import { shouldHide } from '../ShouldHide/ShouldHide.ts'

const selectPickBuiltin = async (item: ProtoVisibleItem & { readonly id: string }): Promise<SelectPickResult> => {
  if (item.id === 'QuickPick.showColorTheme') {
    return {
      command: QuickPickReturnValue.OpenColorTheme,
    }
  }
  if (item.id === 'QuickPick.changeLanguageMode') {
    return {
      command: QuickPickReturnValue.OpenLanguageMode,
    }
  }
  const args = item.args || []
  // TODO ids should be all numbers for efficiency -> also directly can call command
  await RendererWorker.invoke(item.id, ...args)
  if (shouldHide(item)) {
    return {
      command: QuickPickReturnValue.Hide,
    }
  }
  return {
    command: QuickPickReturnValue.KeepOpen,
  }
}

const selectPickExtension = async (item: ProtoVisibleItem & { readonly id: string }, applicationId?: string): Promise<SelectPickResult> => {
  const id = item.id.slice(4) // TODO lots of string allocation with 'ext.' find a better way to separate builtin commands from extension commands
  try {
    if (applicationId === undefined) {
      await RendererWorker.invoke('ExtensionHost.executeCommand', id)
    } else {
      await RendererWorker.invoke('Application.execute', applicationId, 'ExtensionHost.executeCommand', id)
    }
  } catch (error) {
    await ErrorHandling.handleError(error, false)
    await ErrorHandling.showErrorDialog(error)
    return {
      command: QuickPickReturnValue.Hide,
    }
  }
  return {
    command: QuickPickReturnValue.Hide,
  }
}

export const selectPick = async (item: ProtoVisibleItem, _value = '', applicationId?: string): Promise<SelectPickResult> => {
  const command = item as ProtoVisibleItem & { readonly id: string }
  const { id } = command
  if (id.startsWith('ext.')) {
    return selectPickExtension(command, applicationId)
  }
  return selectPickBuiltin(command)
}
