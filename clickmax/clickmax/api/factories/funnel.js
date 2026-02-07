import cryptoRandomString from 'crypto-random-string'

export default ({ BaseFactory, falso, models }) => class Funnel extends BaseFactory {
  static Model = models.Funnel

  static collection() {
    return {
      id: falso.randUuid(),
      name: falso.randProductName(),
      description: null,
      path: falso.randUuid(),
      type: falso.rand([
        'leadCapture',
        'lowPriceSales',
        'sequentialSales',
      ]),
      category: falso.rand([
        'basic',
        'premium',
      ]),
      template: falso.randBoolean(),
      token: cryptoRandomString({ length: 8, type: 'alphanumeric' }),
      shared_name: falso.randProductName(),
      unique_share: falso.randBoolean(),
      active: falso.randBoolean(),
    }
  }
}
