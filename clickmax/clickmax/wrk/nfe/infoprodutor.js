function infoprodutorGenerateSale(offers, transaction, outgoing) {
  const STATUS_MAP = {
    CANCELED: new Set(['canceled', 'refunded', 'failed']),
    LOCKED: new Set(['chargedBack', 'dispute']),
  }

  const baseStructure = {
    empresa_uuid: outgoing.api_tokens.empresa_uuid,
    codigo: transaction.id,
    status: 'PENDING',
    tipo_origem: 'PRODUCER',
    forma_pagamento: paymentMethod(transaction.type),
    comissao: 0,
    data_venda: formattedDate(transaction.createdAt),
    fim_garantia: formattedDate(transaction.createdAt, offers.limitToRefund),
    cliente: infoprodutorCliente(transaction),
    items: infoprodutorItens(offers),

    // Alterar o método de envio conforme o trigger
    outgoing_method: outgoing.trigger === 'SALE_MADE' ? 'POST' : 'PATCH',
    outgoing_path: outgoing.trigger === 'SALE_MADE' ? '' : `/${transaction.id}`,
  }

  if (STATUS_MAP.LOCKED.has(transaction.status)) {
    return { ...baseStructure, status: 'LOCKED' }
  }

  if (STATUS_MAP.CANCELED.has(transaction.status)) {
    return { ...baseStructure, status: 'CANCELED' }
  }

  return baseStructure
}

function infoprodutorItens(offers) {
  return offers.map((offer) => {
    const original = offer.originalPrice / 100
    const final = (offer.newPrice || offer.originalPrice) / 100

    return {
      codigo: offer.id,
      produto: offer.name,
      quantidade: 1,
      valor_unitario: final,
      desconto: original - final,
    }
  })
}

function infoprodutorCliente(transaction) {
  const countryCode = transaction.buyerPhone?.countryCode?.replace('+', '')
  const isForeign = countryCode ? countryCode !== '55' : false

  const normalize = (value) => {
    return value === undefined || value === null || value === '' ? null : value
  }

  const hasAddress = transaction.buyerAddress?.street
  const address = {
    pais: normalize(transaction.buyerAddress?.country === 'BR' ? 'BRA' : transaction.buyerAddress?.country),
    cep: normalize(transaction.buyerAddress?.zipCode),
    logradouro: normalize(transaction.buyerAddress?.street),
    numero: normalize(transaction.buyerAddress?.number),
    complemento: normalize(transaction.buyerAddress?.complement),
    bairro: normalize(transaction.buyerAddress?.neighborhood),
    codigo_municipio: null,
    municipio: normalize(transaction.buyerAddress?.city),
  }

  return {
    nome: transaction.buyerName,
    documento: transaction.buyerDocument,
    estrangeiro: isForeign,
    telefone: `${countryCode}${transaction.buyerPhone?.areaCode}${transaction.buyerPhone?.number}`,
    inscricao_estadual: '',
    contribuinte_icms: true,
    tipo: transaction.buyerDocument.toString().length > 11 ? 'PJ' : 'PF',
    email: transaction.buyerEmail,
    endereco: hasAddress ? address : null,
  }
}

// Formata a data de "2024-09-24T19:09:50.051Z" para yyyy-mm-dd hh:mm:ss
function formattedDate(dateString, daysToAdd = 0) {
  const date = new Date(dateString)
  date.setDate(date.getDate() + daysToAdd)
  return date.getFullYear() + '-' +
    String(date.getMonth() + 1).padStart(2, '0') + '-' +
    String(date.getDate()).padStart(2, '0') + ' ' +
    String(date.getHours()).padStart(2, '0') + ':' +
    String(date.getMinutes()).padStart(2, '0') + ':' +
    String(date.getSeconds()).padStart(2, '0')
}

function paymentMethod(method) {
  switch (method) {
    case 'credit':
      return method.toUpperCase()
    case 'pix':
      return method.toUpperCase()
    case 'boleto':
      return 'BILLET'
    default:
      return method.toUpperCase()
  }
}

export { infoprodutorItens, infoprodutorCliente, infoprodutorGenerateSale }
