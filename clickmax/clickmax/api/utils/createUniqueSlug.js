import slugify from 'slugify'
import { Retrier } from '@humanwhocodes/retry'

export default function(scope) {
  const retrier = new Retrier((error) => {
    return error.message === 'UNIQUE: : slug'
  })

  return async function createUniqueSlug({
    name,
    projectId,
    domainId,
    currentSlug,
    currentDomainId,
    startWithSuffix = false,
  }) {
    let count = startWithSuffix ? 1 : 0
    return await retrier.retry(async() => {
      count += 1

      const suffix = `${count !== 1 ? `-${Math.floor(10000000 + Math.random() * 90000000)}` : ''}`
      const uniqueSlug = slugify(`${name.slice(0, 60)}${suffix}`, { strict: true, lower: true })

      if (projectId) {
        const { duplicatedSlugsByProject, duplicatedSlugsByDomain } = await scope.utils.checkDuplicatedSlugs({
          projectId,
          domainId,
          slug: uniqueSlug,
        })

        if (currentSlug) {
          if (
            (duplicatedSlugsByDomain > 0 && (currentSlug !== uniqueSlug || currentDomainId !== domainId)) ||
            (duplicatedSlugsByProject > 0 && currentSlug !== uniqueSlug)
          ) {
            throw new Error('UNIQUE: : slug')
          }
        } else {
          if (duplicatedSlugsByProject > 0 || duplicatedSlugsByDomain > 0) {
            throw new Error('UNIQUE: : slug')
          }
        }

        return uniqueSlug
      }

      const projectSlug = `${uniqueSlug}${count === 1 ? `-${Math.floor(10000000 + Math.random() * 90000000)}` : ''}`
      const countProjects = await scope.models.Project.query()
        .count()
        .where({
          slug: projectSlug,
        })
        .fetch()
        .run()

      if (countProjects > 0) {
        throw new Error('UNIQUE: : slug')
      }

      return projectSlug
    },
    )
  }
}
