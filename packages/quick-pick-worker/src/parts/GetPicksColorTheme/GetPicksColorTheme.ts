import type { ProtoVisibleItem } from '../ProtoVisibleItem/ProtoVisibleItem.ts'
import * as GetColorThemeNames from '../GetColorThemeNames/GetColorThemeNames.ts'

const toProtoVisibleItem = (name: string): ProtoVisibleItem => {
  const pick: ProtoVisibleItem = {
    description: '',
    direntType: 0,
    fileIcon: '',
    icon: '',
    label: name,
    matches: [],
    uri: '',
  }
  return pick
}

export const getPicks = async ({ assetDir = '', platform = 0 }: Readonly<{ assetDir?: string; platform?: number }> = {}): Promise<
  readonly ProtoVisibleItem[]
> => {
  const colorThemeNames = await GetColorThemeNames.getColorThemeNames(assetDir, platform)
  const picks = colorThemeNames.map(toProtoVisibleItem)
  return picks
}
