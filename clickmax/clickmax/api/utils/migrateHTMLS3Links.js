import { randomUUID } from 'node:crypto'

export default function(scope) {
  return async function migrateHTMLS3Links({
    body,
    projectId,
    pageId,
  }) {
    let newPageHtml = body
    if (newPageHtml?.includes('https://s3.amazonaws.com')) {
      const urlRegex = /https:\/\/s3\.amazonaws\.com\/([^'"&\)\s]+)/g
      const s3Urls = newPageHtml.match(urlRegex)

      if (s3Urls) {
        const imageUploadPromises = s3Urls.map(async(s3Url) => {
          const s3UrlParts = s3Url.split('/')
          const bucket = s3UrlParts[3]
          const key = s3UrlParts.slice(4).join('/')

          const filename = `${projectId}/${pageId}/uploads/${randomUUID()}`

          let imageUrl = ''

          try {
            await scope.s3.projects.copyObject(filename, `/${bucket}/${key}`)
            imageUrl = await scope.s3.projects.getUrl(filename)
          } catch (e) {}

          newPageHtml = newPageHtml.replace(s3Url, imageUrl)
        })

        await Promise.all(imageUploadPromises)
      }
    }
    return newPageHtml
  }
}
