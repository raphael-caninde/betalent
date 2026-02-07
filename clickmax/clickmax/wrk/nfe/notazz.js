export function generateNotazzInvoice(offers, transaction, outgoing) {
  return {
    API_KEY: outgoing.api_tokens.api_key,
    // Se for uma venda, o método é create_nfe_55
    // Caso for um cancelamento, reembolso ou chargedBack, o método é cancel_nfe_55
    METHOD:
      outgoing.trigger === 'SALE_MADE' ? 'create_nfe_55' : 'cancel_nfe_55',
    DESTINATION_NAME: transaction.buyerName,
    DESTINATION_TAXID: transaction.buyerDocument,
    DESTINATION_TAXTYPE: getDocumentType(transaction.buyerDocument),
    // Caso não seja fornecido, o endereço do comprador será utilizado o endereço da EXPONENCIAL
    DESTINATION_STREET:
      transaction.buyerAddress.street || 'Rua Bernardo Guimaraes',
    DESTINATION_NUMBER: transaction.buyerAddress.number || '245',
    DESTINATION_DISTRICT:
      transaction.buyerAddress.neighborhood || 'Funcionarios',
    DESTINATION_CITY: transaction.buyerAddress.city || 'Belo Horizonte',
    DESTINATION_UF: transaction.buyerAddress.state || 'MG',
    DESTINATION_ZIPCODE: transaction.buyerAddress.zipCode || '30140080',
    DESTINATION_EMAIL: transaction.buyerEmail,
    DOCUMENT_BASEVALUE: (transaction.amount / 100).toString(),
    DOCUMENT_PRODUCT: getDocumentProducts(offers),
    EXTERNAL_ID: transaction.id,
    REQUEST_ORIGIN: 'Clickmax',

    // Cancelamento
    REASON: 'Cancelado!',
  }
}

function getDocumentType(document) {
  const doc = document.toString().replace(/\D/g, '')

  if (/[a-zA-Z]/.test(document) || doc.length < 11 || doc.length > 14) {
    return 'E'
  }

  return doc.length === 11 ? 'F' : 'J'
}

function getDocumentProducts(offers) {
  const documentProduct = {}

  offers.forEach((offer, index) => {
    const original = offer.originalPrice / 100
    const final = (offer.newPrice || offer.originalPrice) / 100

    const chave = String(index + 1)

    documentProduct[chave] = {
      DOCUMENT_PRODUCT_COD: offer.id,
      DOCUMENT_PRODUCT_NAME: offer.name,
      DOCUMENT_PRODUCT_QTD: 1,
      DOCUMENT_PRODUCT_UNITARY_VALUE: final,
      desconto: original - final,
    }
  })

  return documentProduct
}
