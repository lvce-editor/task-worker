import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'quickpick.select-file'

// Requires the integrated Quick Pick and workspace filesystem fixtures.
export const skip = 1

export const test: Test = async ({ Editor, FileSystem, QuickPick, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/a.txt`, 'abc')
  await Workspace.setUri(tmpDir)
  await QuickPick.open()
  await QuickPick.setValue('a.txt')

  // act
  await QuickPick.selectItem('a.txt')

  // assert

  await Editor.shouldHaveText('abc')
}
