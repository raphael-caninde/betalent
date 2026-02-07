/**
 * Extracts the file extension from a file type string.
 *
 * @example
 * extractFileExtensionFromType('image/png') // 'png'
 * extractFileExtensionFromType('audio/mpeg') // 'mpeg'
 * extractFileExtensionFromType('test') // 'test'
 */
export function extractFileExtensionFromType (extension) {
  return extension.includes('/') ? extension.split('/')[1] : extension
}
