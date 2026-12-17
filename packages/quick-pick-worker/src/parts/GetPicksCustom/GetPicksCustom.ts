import type { CustomQuickPickOptions } from '../CustomQuickPickOptions/CustomQuickPickOptions.ts'
import type { ProtoVisibleItem } from '../ProtoVisibleItem/ProtoVisibleItem.ts'
import * as CustomQuickPickItems from '../CustomQuickPickItems/CustomQuickPickItems.ts'
import * as ExtensionHostWorker from '../ExtensionHostWorker/ExtensionHostWorker.ts'
import * as IsTextInput from '../IsTextInput/IsTextInput.ts'
import { state } from '../QuickPickEntriesCustom/QuickPickEntriesCustomState.ts'

const toProtoVisibleItem = (
  item: Pick<ProtoVisibleItem, 'args' | 'command' | 'label' | 'value'> & Partial<Pick<ProtoVisibleItem, 'description' | 'icon'>>,
): ProtoVisibleItem => {
  const { args, command, description = '', icon = '', label, value } = item
  return {
    args,
    command,
    description,
    direntType: 0,
    fileIcon: '',
    icon,
    label,
    matches: [],
    uri: '',
    value,
  }
}

export const getPicks = async (searchValue: string, args: readonly unknown[]): Promise<readonly ProtoVisibleItem[]> => {
  state.args = args
  if (IsTextInput.isTextInput(args)) {
    return []
  }
  const options = args.at(-1) as CustomQuickPickOptions | undefined
  let items: readonly unknown[]
  if (options?.mode === 'quickInput') {
    items =
      searchValue === '' && options.customItemsId
        ? CustomQuickPickItems.get(options.customItemsId)
        : ((await ExtensionHostWorker.invoke('ExtensionHostQuickPick.renderQuickInput', options.quickInputId, searchValue)) as readonly unknown[])
  } else {
    items = options?.customItemsId ? CustomQuickPickItems.get(options.customItemsId) : (args[1] as readonly unknown[] | undefined) || []
  }
  const mapped = items.map((item) => toProtoVisibleItem(item as Parameters<typeof toProtoVisibleItem>[0]))
  return mapped
}
