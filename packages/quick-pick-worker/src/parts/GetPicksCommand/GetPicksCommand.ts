import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { ProtoVisibleItem } from '../ProtoVisibleItem/ProtoVisibleItem.ts'
import type { QuickPickCommand } from '../QuickPickCommand/QuickPickCommand.ts'
import * as CollectWarnings from '../CollectWarnings/CollectWarnings.ts'
import * as ErrorHandling from '../ErrorHandling/ErrorHandling.ts'
import * as MenuEntriesState from '../MenuEntriesState/MenuEntriesState.ts'

const changeLanguageModePick = {
  id: 'QuickPick.changeLanguageMode',
  label: 'Change Language Mode',
}

// TODO combine Ajax with cache (specify strategy: cacheFirst, networkFirst)
const getBuiltinPicks = async (): Promise<readonly QuickPickCommand[]> => {
  const builtinPicks = await MenuEntriesState.getAll()
  return [...builtinPicks, changeLanguageModePick]
}

const prefixIdWithExt = (item: QuickPickCommand): QuickPickCommand => {
  return {
    ...item,
    id: `ext.${item.id}`,
    label: (item.label || item.id) as string,
  }
}

const getExtensionPicks = async (assetDir: string, platform: number, applicationId?: string): Promise<readonly QuickPickCommand[]> => {
  try {
    // TODO
    // Assert.string(assetDir)
    // Assert.number(platform)
    // TODO ask extension management worker directly
    // TODO don't call this every time, cache the results
    const extensionPicks =
      applicationId === undefined
        ? await RendererWorker.invoke('ExtensionHost.getCommands', assetDir, platform)
        : await RendererWorker.invoke('Application.execute', applicationId, 'ExtensionHost.getCommands', assetDir, platform)
    if (!extensionPicks) {
      return []
    }
    const warnings = CollectWarnings.collectWarnings(extensionPicks)
    for (const warning of warnings) {
      ErrorHandling.warn(`[QuickPick] ${warning}`)
    }
    const mappedPicks = extensionPicks.map(prefixIdWithExt)
    return mappedPicks
  } catch (error) {
    console.error(`Failed to get extension picks: ${error}`)
    return []
  }
}

const toProtoVisibleItem = (item: QuickPickCommand): ProtoVisibleItem => {
  const pick: ProtoVisibleItem = {
    args: item.args as readonly unknown[] | undefined,
    description: '',
    direntType: 0,
    fileIcon: '',
    icon: '',
    id: item.id,
    label: item.label,
    matches: [],
    uri: '',
  }
  return pick
}

export const getPicks = async (
  value: string,
  args: readonly unknown[],
  { applicationId, assetDir = '', platform = 0 }: { assetDir?: string; platform?: number; applicationId?: string } = {},
): Promise<readonly ProtoVisibleItem[]> => {
  // TODO get picks in parallel
  const builtinPicks = await getBuiltinPicks()
  const extensionPicks = await getExtensionPicks(assetDir, platform, applicationId)
  const allPicks = [...builtinPicks, ...extensionPicks]
  const converted = allPicks.map(toProtoVisibleItem)
  return converted
}
