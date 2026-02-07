export default ({ BaseFactory, falso, models }) => class Domain extends BaseFactory {
  static Model = models.Domain

  static collection() {
    return {
      id: falso.randUuid(),
      name: `${falso.randWord()}_${falso.randUuid()}`,
      status: falso.rand(['connecting', 'connected', 'disconnected']),
      origin: falso.rand(['clickmax', 'external']),
      reseller: falso.randBoolean(),
      options: JSON.stringify({
        scripts: falso.randWord(),
        privacy: falso.randWord(),
        cookies: falso.randWord(),
        terms: falso.randWord(),
        metaFacebook: falso.randWord(),
        metaGoogleAnalytics: falso.randWord(),
        metaGoogleAds: falso.randWord(),
        metaPinterest: falso.randWord(),
        metaTaboola: falso.randWord(),
        metaTiktok: falso.randWord(),
        metaTwitter: falso.randWord(),
        hasMetaFacebook: falso.randBoolean(),
        hasMetaGoogleAnalytics: falso.randBoolean(),
        hasMetaGoogleAds: falso.randBoolean(),
        hasMetaPinterest: falso.randBoolean(),
        hasMetaTaboola: falso.randBoolean(),
        hasMetaTiktok: falso.randBoolean(),
        hasMetaTwitter: falso.randBoolean(),
      }),
    }
  }
}
