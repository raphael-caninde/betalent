export const cluster = false
export const config = {
  repeat: {
    pattern: '0 0 1,4,7,10,13,16,19,22 * * *',
  },
}

export default ({ Query, queues }) => {
  return async function() {
    const domains = await new Query({ tableName: 'Domains', deletedAt: 'deleted_at' })
      .select('id', 'name')
      .where({
        status: 'connected',
        origin: 'external',
      })
      .orderBy('checked_at', 'DESC')
      .limit(300)
      .fetchAll()
      .run()

    const domainIds = []
    for await (const domain of domains) {
      queues.domain.add(
        'propagated',
        {
          domainId: domain.id,
          domainName: domain.name,
        },
        {
          attempts: 2,
          backoff: 1000,
        },
      )

      domainIds.push(domain.id)
    }
    await new Query({ tableName: 'Domains', deletedAt: 'deleted_at' })
      .whereIn('id', domainIds)
      .update({
        checked_at: new Date(),
      })
      .run()
  }
}
