export const findCheckoutLogo = (url: string) => {
  const checkouts = [
    'eduzz',
    'hotmart',
    'kiwify',
    'monetizze',
    'pagarme',
    'perfectpay',
    'ticto',
    'clickmax',
    'zapier',
    'make',
    'piperun',
    'circle',
    'vunel',
    'manychat',
    'notadoinfoprodutor',
    'notazz',
    'nibo',
    'googlesheets',
    'jivochat',
    'zendesk',
    'intercom',
    'zoomwebinar',
    'hubspot',
    'pipedrive',
    'rdstation',
    'calendly',
    'shopify',
    'woocommerce',
    'dropbox',
    'drive',
    'slack',
    'discord',
    'basecamp',
    'notion',
    'eventbrite',
    'quickbooks',
    'startbet',
    'yampi',
    'stripe',
    'activecampaign',
    'vstage',
    'webinarkit',
    'tmb',
  ]
  const regex = new RegExp(checkouts.join('|'), 'i')

  if (regex.test(url)) {
    const checkout = checkouts.find((logo) => url.includes(logo))
    return (
      <img
        src={`/images/product/${checkout}.png`}
        width={42}
        height={42}
        className="rounded-lg"
        alt="Logo do checkout"
      />
    )
  }

  return (
    <img
      src={'/images/product/clickmax.png'}
      width={42}
      height={42}
      className="rounded-full"
      alt="Logo Clickmax"
    />
  )
}
