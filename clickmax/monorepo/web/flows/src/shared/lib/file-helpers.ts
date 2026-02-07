export function getFileExtensionFromUrl(url: string) {
  try {
    const parsedUrl = new URL(url)
    const pathname = parsedUrl.pathname
    const lastDotIndex = pathname.lastIndexOf('.')
    if (lastDotIndex === -1) return ''
    return pathname.slice(lastDotIndex + 1)
  } catch (_e) {
    return ''
  }
}

/**
 * Extracts the file extension from a file type string.
 *
 * @example
 * extractFileExtensionFromType('image/png') // 'png'
 * extractFileExtensionFromType('audio/mpeg') // 'mpeg'
 * extractFileExtensionFromType('test') // 'test'
 */
export function extractFileExtensionFromType(extension: string) {
  const [_, _extension] = extension.split('/')
  return extension.includes('/') ? _extension : extension
}

export const acceptedTypes = {
  file: {
    'application/pdf': ['.pdf'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    'application/vnd.ms-powerpoint': ['.ppt'],
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
    'application/vnd.ms-excel': ['.xls'],
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    'application/vnd.amazon.ebook': ['.azw'],
    'application/json': ['.json'],
    'application/vnd.oasis.opendocument.spreadsheet': ['.ods'],
    'application/vnd.oasis.opendocument.text': ['.odt'],
    'application/xml': ['.xml'],
    'text/csv': ['.csv'],
  },
  audio: { 'audio/*': ['.mp3', '.acc', '.ogg'] },
  image: { 'image/*': ['.jpeg', '.png', '.jpg', '.webp'] },
  video: { 'video/*': ['.mp4', '.webm', '.ogg', '.mov', '.mkv'] },
}

export const maxSize = {
  audio: 16 * 1024 * 1024,
  file: 100 * 1024 * 1024,
  image: 5 * 1024 * 1024,
  video: 16 * 1024 * 1024,
}

export function convertBinaryNotationToDecimal(number: number | undefined, exp: 2) {
  if (!number) return 0

  return number * (1000 / 1024) ** exp
}
