const RE_PROTOCOL = /^([a-z-]+):\/\//

export const getProtocol = (uri: string): string => {
  const protocolMatch = RE_PROTOCOL.exec(uri)
  if (protocolMatch) {
    return protocolMatch[1]
  }
  return ''
}
