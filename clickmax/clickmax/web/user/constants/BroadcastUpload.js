export const allowedMimeTypes = {
  audio: [
    'audio/aac',
    'audio/mp4',
    'audio/amr',
    'audio/mpeg',
    'audio/ogg; codecs=opus'
  ],
  file: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.amazon.ebook',
    'application/json',
    'application/vnd.oasis.opendocument.spreadsheet',
    'application/vnd.oasis.opendocument.text',
    'application/xml',
    'text/csv',
  ],
  image: [
    'image/jpeg',
    'image/png'
  ],
  video: [
    'video/mp4',
    'video/3gpp'
  ]
}

export const maxSize = {
  audio: 16 * 1024 * 1024,
  file: 100 * 1024 * 1024,
  image: 5 * 1024 * 1024,
  video: 16 * 1024 * 1024,
}
