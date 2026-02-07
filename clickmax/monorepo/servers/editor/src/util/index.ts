import type { FastifyQueues } from '@clickmax/queues'
import type { StorageS3 } from '@clickmax/storage'

export async function getBodyAndCss(
  pageId: string,
  projectId: string,
  queues: FastifyQueues,
  s3: StorageS3,
): Promise<[string, string]> {
  // Tenta encontrar um job pendente na fila
  const jobs = await queues.page.getDelayed('publishToS3')

  // procura o job mais recente para este pageId
  const match = jobs.findLast((entry) => entry.data.pageId === pageId)

  if (match) {
    return [match.data.body, match.data.css]
  }

  // Se não encontrou job, busca diretamente no S3
  const [body, css] = await Promise.all([
    s3.projects.get([projectId, pageId, 'body.html']),
    s3.projects.get([projectId, pageId, 'page.css']),
  ])

  return [body, css]
}
