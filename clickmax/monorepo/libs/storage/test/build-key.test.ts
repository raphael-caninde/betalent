import assert from 'node:assert'
import test, { describe } from 'node:test'
import { buildKey } from '../src/build-key.js'

describe('buildKey()', () => {
  // Basic setup
  const cloudfront = 'https://cdn.example.com'

  test('removes cloudfrontUrl from the beginning', () => {
    const key = buildKey(cloudfront, ['https://cdn.example.com/images/photo.jpg'])
    assert.strictEqual(key, 'images/photo.jpg')
  })

  test('removes trailing slash', () => {
    const key = buildKey(cloudfront, ['https://cdn.example.com/images/photo.jpg/'])
    assert.strictEqual(key, 'images/photo.jpg')
  })

  test('does not strip unrelated prefix', () => {
    const key = buildKey(cloudfront, ['https://other.cdn.com/images/photo.jpg'])
    assert.strictEqual(key, 'https://other.cdn.com/images/photo.jpg')
  })

  test('works with nested array arguments', () => {
    const key = buildKey(cloudfront, [['images'], ['subfolder/photo.jpg']])
    assert.strictEqual(key, 'images/subfolder/photo.jpg')
  })

  test('handles empty string in args', () => {
    const key = buildKey(cloudfront, ['', 'images', 'photo.jpg'])
    assert.strictEqual(key, 'images/photo.jpg')
  })

  test('handles random strings', () => {
    const key = buildKey(cloudfront, ['random', 'string', 'test'])
    assert.strictEqual(key, 'random/string/test')
  })

  test('works many leading slashes', () => {
    const key = buildKey(cloudfront, ['https://cdn.example.com///////images/photo.jpg'])
    assert.strictEqual(key, 'images/photo.jpg')

    const key2 = buildKey(cloudfront, [
      'https://cdn.example.com/////////////////////images/photo.jpg///////////////////////',
    ])
    assert.strictEqual(key2, 'images/photo.jpg')
  })
})
