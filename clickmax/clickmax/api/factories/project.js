export default ({ BaseFactory, falso, models }) => class Project extends BaseFactory {
  static Model = models.Project

  static collection() {
    return {
      id: falso.randUuid(),
      name: falso.randWord(),
      slug: `${falso.randWord()}-${falso.randNumber({ min: 100000, max: 999999 })}`,
      image_cover_url: 'https://loremflickr.com/320/240',
      image_icon_url: 'https://loremflickr.com/320/240',
      active: falso.randBoolean(),
      setup: JSON.stringify({ confirmedWebhook: false, checkoutLink: null, useClickmaxDomain: false, funnelId: null }),
    }
  }
}
