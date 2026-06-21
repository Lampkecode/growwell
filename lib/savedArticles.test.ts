jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
)

import AsyncStorage from '@react-native-async-storage/async-storage'
import { getSaved, toggleSaved } from './savedArticles'

beforeEach(async () => {
  await AsyncStorage.clear()
})

describe('savedArticles', () => {
  const a = 'https://example.com/a'
  const b = 'https://example.com/b'

  it('starts empty', async () => {
    expect(await getSaved()).toEqual([])
  })

  it('toggles a url on and off, returning the updated list', async () => {
    expect(await toggleSaved(a)).toEqual([a])
    expect(await getSaved()).toEqual([a])
    expect(await toggleSaved(b)).toEqual([a, b])
    expect(await toggleSaved(a)).toEqual([b])
    expect(await getSaved()).toEqual([b])
  })

  it('ignores malformed stored data', async () => {
    await AsyncStorage.setItem('kidnutri_saved_articles', '{not json')
    expect(await getSaved()).toEqual([])
  })
})
