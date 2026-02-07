export default function(scope) {
  return async function handleImageCopy(duplicatedProject, sourceProject, affiliateId, transaction) {
    if (sourceProject.imageCoverUrl) {
      const coverFilename = `${affiliateId}/cover/${duplicatedProject.id}`
      const [coverBucket, ...coverKeyParts] = sourceProject.imageCoverUrl.split('/').slice(2)
      await scope.s3.projects.copyObject(coverFilename, `/${coverBucket}/${coverKeyParts.join('/')}`)
      const coverUrl = scope.s3.projects.getUrl(coverFilename)
      await scope.models.Project.updateBySlug(
        {
          slug: duplicatedProject.slug,
          userId: duplicatedProject.id,
          transaction,
        },
        {
          image_cover_url: coverUrl,
        })
    }
    if (sourceProject.imageIconUrl) {
      const iconFilename = `${affiliateId}/icon/${duplicatedProject.id}`
      const [iconBucket, ...iconKeyParts] = sourceProject.imageIconUrl.split('/').slice(2)
      await scope.s3.projects.copyObject(iconFilename, `/${iconBucket}/${iconKeyParts.join('/')}`)
      const iconUrl = scope.s3.projects.getUrl(iconFilename)
      await scope.models.Project.updateBySlug(
        {
          slug: duplicatedProject.slug,
          userId: duplicatedProject.id,
          transaction,
        },
        {
          image_icon_url: iconUrl,
        })
    }
  }
}
