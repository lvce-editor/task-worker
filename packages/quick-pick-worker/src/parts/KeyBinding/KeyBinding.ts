export interface KeyBinding {
  readonly args?: readonly unknown[]
  readonly command: string
  readonly key: number
  readonly when: number
}
