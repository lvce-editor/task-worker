import { expect, test } from '@jest/globals'
import { FileSearchWorker } from '@lvce-editor/rpc-registry'
import * as SearchFile from '../src/parts/SearchFile/SearchFile.ts'

test('searchFile forwards to file search worker', async () => {
  const invocations: unknown[] = []
  FileSearchWorker.set({
    dispose: async (): Promise<void> => {},
    async invoke(method: string, ...params: readonly unknown[]) {
      invocations.push([method, ...params])
      return ['/test/file.txt']
    },
    invokeAndTransfer: async (): Promise<void> => {},
    send: (): void => {},
  })

  const items = await SearchFile.searchFile('/test', 'test', true, '')

  expect(items).toEqual(['/test/file.txt'])
  expect(invocations).toEqual([['FileSearch.searchFile', '/test', 'test', true, '']])
})
