export default function(scope) {
  return async function checkImage({ url, isFunnel = false }) {
    try {
      if (await scope.s3.projects.checkObjectExists(url)) {
        return scope.s3.projects.getUrl(url)
      }
      if (isFunnel) {
        const projectId = url.split('/')[0]
        const funnelId = url.split('/')[1]
        const page = await scope.utils.getFunnelFirstPage({ funnelId })
        if (page) {
          return scope.s3.projects.getUrl(`${projectId}/${page?.id}/thumbnail.png`)
        }
      }
      return scope.s3.projects.getUrl('placeholder.png')
    } catch (error) {
      return ''
    }
  }
}
