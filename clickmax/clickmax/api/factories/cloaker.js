export default ({ BaseFactory, falso, models }) => class Cloaker extends BaseFactory {
  static Model = models.Cloaker

  static collection() {
    return {
      id: falso.randUuid(),
      name: falso.randWord(),
      route: falso.randUuid(),
      active: falso.randBoolean(),
      filters: JSON.stringify({
        blockedCountries: falso.randCountry({ length: 5 }),
        blockedOS: falso.rand(['Windows', 'Ubuntu', 'Mac', 'Android', 'IOS'], { length: 2 }),
        blockedIPs: falso.randIp({ length: 10 }),
        blockedBrowsers: falso.randBrowser({ length: 3 }),
        blockedPlatforms: falso.randOAuthProvider({ length: 3 }),
      }),
      neutral_page_type: falso.rand(['embed', 'redirect', 'page']),
      neutral_page_url: falso.randUrl(),
      neutral_page_id: null,
      ad_page_type: falso.rand(['embed', 'redirect', 'page']),
      ad_page_url: falso.randUrl(),
      ad_page_id: null,
      options: JSON.stringify({
        clicksToForceNeutralPageUpTo: falso.randNumber(),
        disableBackButton: falso.randBoolean(),
        replaceBackButtonUrl: falso.randUrl(),
        fixDestinationLinkForRepeatedHits: falso.randBoolean(),
        blockWithoutUTM: falso.randBoolean(),
        disableRightClick: falso.randBoolean(),
      }),
    }
  }
}
