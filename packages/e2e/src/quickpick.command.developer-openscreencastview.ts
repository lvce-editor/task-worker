import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.command.developer-openscreencastview'

// Requires the editor integration that provides the Developer: Open ScreenCast View command to Quick Pick.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  await QuickPick.executeCommand('>Developer: Open ScreenCast View')

  // act
  await QuickPick.selectIndex(0)

  // assert
  const quickPick = Locator('.QuickPick')
  await expect(quickPick).toBeHidden()
}
