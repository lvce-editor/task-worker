export interface QuickPickCommand {
  readonly args?: unknown
  readonly id: string | number
  readonly label: string
  readonly paletteScope?: unknown
}
