export interface CustomQuickPickOptions {
  readonly acceptInput?: boolean
  readonly callbackOwner?: 'quickPickWorker'
  readonly customItemsId?: number
  readonly executeItemCommand?: boolean
  readonly ignoreFocusOut?: boolean
  readonly initialValue?: string
  readonly mode?: 'quickInput' | 'quickPick'
  readonly placeholder?: string
  readonly quickInputId?: number
}
