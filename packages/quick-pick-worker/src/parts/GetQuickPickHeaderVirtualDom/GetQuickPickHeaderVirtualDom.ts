import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as GetQuickPickInputVirtualDom from '../GetQuickPickInputVirtualDom/GetQuickPickInputVirtualDom.ts'

const quickPickHeaderNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.QuickPickHeader,
  type: VirtualDomElements.Div,
}

export const getQuickPickHeaderVirtualDom = (placeholder = '', ariaLabel?: string, textInput = false): readonly VirtualDomNode[] => {
  return [quickPickHeaderNode, ...GetQuickPickInputVirtualDom.getQuickPickInputVirtualDom(placeholder, ariaLabel, textInput)]
}
