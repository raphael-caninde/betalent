export const metaTypes = ['video', 'file', 'audio', 'image', 'code', 'zip']

export const mimetypeData = {
  video: [
    'video/mp4',
    'video/x-msvideo',
    'video/mpeg',
    'video/ogg',
    'video/webm',
    'video/3gpp',
    'video/quicktime',
    'video/x-matroska', // Matroska video format
    'video/x-flv', // Flash video format
    'video/x-ms-wmv', // Windows Media Video
  ],
  audio: [
    'audio/aac',
    'audio/mp4',
    'audio/amr',
    'audio/mpeg',
    'audio/ogg',
    'audio/ogg codecs=opus',
    'audio/wav',
    'audio/webm',
    'audio/flac', // Free Lossless Audio Codec
    'audio/x-ms-wma', // Windows Media Audio
    'audio/x-wav', // Microsoft WAV audio
  ],
  image: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/bmp',
    'image/svg+xml',
    'image/webp',
    'image/tiff',
    'image/heif',
    'image/heic',
    'image/vnd.adobe.photoshop', // Photoshop file
    'image/x-icon', // Icon files
    'image/heic',
    'image/jfif',
    'image/avif',
  ],
  code: [
    'text/javascript',
    'application/javascript',
    'application/json',
    'application/xml',
    'text/html',
    'text/css',
    'application/x-sh',
    'application/x-python-code',
    'application/x-httpd-php',
    'application/x-ruby',
    'application/java-archive',
    'application/x-java-serialized-object',
    'application/x-csharp',
    'application/x-go', // Go programming language files
  ],
  zip: [
    'application/zip',
    'application/x-tar',
    'application/x-rar-compressed',
    'application/gzip',
    'application/x-7z-compressed',
    'application/vnd.ms-cab-compressed',
    'application/x-iso9660-image', // ISO disk image
    'application/x-bzip', // Bzip compressed files
    'application/x-bzip2', // Bzip2 compressed files
  ],
  file: [
    'application/octet-stream', // Generic binary data
    'application/msword', // Legacy Word Doc
    'application/vnd.oasis.opendocument.text', // OpenDocument Text
    'application/vnd.oasis.opendocument.spreadsheet', // OpenDocument Spreadsheet
    'application/pdf',
  ],
}

export const getMetaType = (mimeType: string) => {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  if (mimeType.startsWith('audio/')) return 'audio'

  for (const [metaType, mimeList] of Object.entries(mimetypeData)) {
    if (mimeList.includes(mimeType)) {
      return metaType
    }
  }

  return 'file'
}
