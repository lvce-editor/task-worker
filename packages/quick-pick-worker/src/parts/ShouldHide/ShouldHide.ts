import type { ProtoVisibleItem } from '../ProtoVisibleItem/ProtoVisibleItem.ts'
const hideIds = ['AutoUpdater.checkForUpdates']

export const shouldHide = (item: Pick<ProtoVisibleItem, 'args' | 'id'>): boolean => {
  if (typeof item.id === 'string' && hideIds.includes(item.id)) {
    return false
  }
  if (item.id === 'Viewlet.openWidget' && item.args?.[0] === 'QuickPick') {
    return false
  }
  return true
}
