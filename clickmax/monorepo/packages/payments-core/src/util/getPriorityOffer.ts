import { isAfter } from 'date-fns'
/**
 * Seleciona a oferta de plano com a maior prioridade.
 * Se houverem ofertas com prioridades iguais, seleciona a mais recente.
 *
 * @param planOffers - Lista de ofertas de plano disponíveis.
 * @param transactions - Lista de transações associadas às ofertas.
 * @returns A oferta de plano selecionada ou null se não houver ofertas.
 */
export function getPriorityOffer(
  planOffers: Array<{
    name: string
    id: string
    additionalInfo: { plan?: { priority?: number }; renewalTime?: number }
    ownerId: string
  }>,
  transactions: Array<{ offerId: string; createdAt: Date }>,
) {
  if (planOffers.length === 0) return null

  const transactionMap = transactions.reduce<Record<string, { createdAt: Date }>>(
    (map, transaction) => {
      map[transaction.offerId] = transaction
      return map
    },
    {},
  )

  return planOffers.reduce((prev, current) => {
    const prevPriority = prev.additionalInfo?.plan?.priority ?? Number.POSITIVE_INFINITY
    const currentPriority = current.additionalInfo?.plan?.priority ?? Number.POSITIVE_INFINITY

    // Se as prioridades são diferentes, escolher menor prioridade
    if (currentPriority !== prevPriority) {
      return currentPriority < prevPriority ? current : prev
    }

    // Se as prioridades são iguais, escolher pela transação mais recente
    const prevTransaction = transactionMap[prev.id]
    const currentTransaction = transactionMap[current.id]

    if (prevTransaction && currentTransaction) {
      return isAfter(new Date(currentTransaction.createdAt), new Date(prevTransaction.createdAt))
        ? current
        : prev
    }

    return prev
  })
}
