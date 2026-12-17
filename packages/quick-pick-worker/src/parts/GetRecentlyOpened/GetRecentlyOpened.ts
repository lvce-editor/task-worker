import { RendererWorker } from '@lvce-editor/rpc-registry'

const getUriKey = (uri: string): string => {
  if (!uri.startsWith('/') && !uri.startsWith('file://')) {
    return uri
  }
  const href = uri.startsWith('/') ? `file://${uri}` : uri
  if (!URL.canParse(href)) {
    return uri
  }
  const url = new URL(href)
  while (url.pathname.length > 1 && url.pathname.endsWith('/')) {
    url.pathname = url.pathname.slice(0, -1)
  }
  return url.href
}

const uniq = (array: readonly string[]): readonly string[] => {
  const seen = new Set<string>()
  return array.filter((uri) => {
    const key = getUriKey(uri)
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}

export const getRecentlyOpened = async (): Promise<readonly string[]> => {
  const recentlyOpened = await RendererWorker.getRecentlyOpened()
  return uniq(recentlyOpened)
}
