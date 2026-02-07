import { randomUUID } from 'node:crypto'
import { ApiKyselyDb, ProjectsSchema, UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { PaymentsKyselyDb } from '@clickmax/models/payments'
import { ProductsKyselyDb } from '@clickmax/models/products'
import { Env } from '../src/util/environment.js'

await using paymentsDb = new PaymentsKyselyDb(Env)
await using productsDb = new ProductsKyselyDb(Env)
await using apiDb = new ApiKyselyDb(Env)

const templateEmail = 'template@clickmax.io'
const userEmail = Env.SEED_USER_EMAIL || 'user@clickmax.io'
const password = '$2b$10$DZBgI3/ixK2bC5r.LBmEFeo8CwYWCes/s/QXwA8LffiHujpeO2shO'

let templateUser = await apiDb
  .selectFrom('Users')
  .select('id')
  .where('email', '=', templateEmail)
  .executeTakeFirst()

let user = await apiDb
  .selectFrom('Users')
  .select('id')
  .where('email', '=', userEmail)
  .executeTakeFirst()

if (!templateUser) {
  ;[templateUser] = await apiDb
    .insertInto('Users')
    .values({
      ...mockSchema(UsersSchema),
      id: randomUUID(),
      firstName: 'Template',
      lastName: 'Clickmax',
      email: templateEmail,
      password,
      active: true,
      admin: false,
      template: true,
      imported: null,
      invited: null,
      status: 'approved',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning('id')
    .execute()
}

if (!user) {
  ;[user] = await apiDb
    .insertInto('Users')
    .values({
      ...mockSchema(UsersSchema),
      firstName: 'User',
      lastName: 'Clickmax',
      email: userEmail,
      password,
      active: true,
      admin: false,
      template: false,
      imported: null,
      invited: null,
      status: 'approved',
      createdAt: new Date(),
      updatedAt: new Date(),
      kyc: {
        data: {
          question01: { value: 'answer01' },
          question02: { value: 'answer01' },
          question03: { value: 'answer01' },
          question04: { value: 'answer01' },
          question05: { value: 'answer01' },
        },
        version: '1.0.2',
      },
    })
    .returning('id')
    .execute()
}

const templateProject = await apiDb
  .selectFrom('Projects')
  .select('id')
  .where('name', '=', 'ClickMaxDevTemplate')
  .executeTakeFirst()

if (!templateProject) {
  await apiDb
    .insertInto('Projects')
    .values({
      ...mockSchema(ProjectsSchema),
      id: randomUUID(),
      name: 'ClickMaxDevTemplate',
      ownerId: templateUser.id,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      setup: {
        funnelId: null,
        checkoutLink: null,
        confirmedWebhook: false,
        useClickmaxDomain: false,
      },
      isImported: false,
    })
    .execute()
}

let product = await productsDb
  .selectFrom('Products')
  .select('id')
  .where('name', '=', 'ClickmaxDevProduct')
  .executeTakeFirst()

if (!product) {
  ;[product] = await productsDb
    .insertInto('Products')
    .values({
      id: randomUUID(),
      ownerId: templateUser.id,
      projectId: templateProject.id,
      name: 'ClickmaxDevProduct',
      type: 'external',
    })
    .returning('id')
    .execute()
}

let offer = await productsDb
  .selectFrom('Offers')
  .select('id')
  .where('name', '=', 'clickmax-dev-offer')
  .executeTakeFirst()

if (!offer) {
  ;[offer] = await productsDb
    .insertInto('Offers')
    .values({
      id: randomUUID(),
      ownerId: templateUser.id,
      productId: product.id,
      hash: 'clickmax-dev-offer',
      externalUrl: 'https://app.clickmax.localhost',
      name: 'clickmax-dev-offer',
      currency: 'BRL',
      originalPrice: 9999,
      newPrice: 999,
      type: 'software',
      country: 'BR',
      language: 'pt',
      limitToRefund: 7,
      status: 'approved',
      additionalInfo: {
        plan: {
          type: 'plan',
          items: {
            leads: 4000,
            pages: 500,
            devices: 5,
            domains: 10,
            funnels: 50,
            hosting: 50,
            cloakers: 'advanced',
            gateways: 50,
            products: 50,
            projects: 10,
            webhooks: 50,
            plan_type: 'teams',
            upgradable: false,
            sent_emails: 20000,
            funnel_share: true,
            sent_telegram: 60000,
            workflow_runs: 12000,
            plan_recurrence: 3,
            funnel_analytics: true,
            premium_page_templates: true,
            sent_whatsapp_broadcast: 30000,
            premium_funnel_templates: true,
            premium_message_funnel_templates: true,
          },
          feature: 'teams',
          priority: 1,
          withTrial: false,
          recurrence: 3,
        },
      },
    })
    .returning('id')
    .execute()
}

// Insert into Gateways as before
let gateway = await paymentsDb
  .selectFrom('Gateways')
  .select('id')
  .where('name', '=', 'iopay')
  .executeTakeFirst()

if (!gateway) {
  ;[gateway] = await paymentsDb
    .insertInto('Gateways')
    .values([
      {
        id: randomUUID(),
        name: 'iopay',
        logoUrl: 'https://clickmax.localhost/logo',
        rate: 100,
        endpointUrl: 'https://sandbox.api.iopay.com.br/api',
        isActive: true,
      },
    ])
    .returning('id')
    .execute()
}

let buyer = await paymentsDb
  .selectFrom('Buyers')
  .select('id')
  .where('email', '=', userEmail)
  .executeTakeFirst()

if (!buyer) {
  ;[buyer] = await paymentsDb
    .insertInto('Buyers')
    .values([
      {
        id: user.id,
        email: userEmail,
        name: 'User Tester',
        document: '00000000000',
      },
    ])
    .returning('id')
    .execute()
}

let [seller] = await paymentsDb
  .selectFrom('Sellers')
  .select('id')
  .where('email', '=', userEmail)
  .where('Sellers.deletedAt', 'is', null)
  .execute()

if (!seller) {
  ;[seller] = await paymentsDb
    .insertInto('Sellers')
    .values([
      {
        id: user.id,
        mcc: 1234,
        accountType: 'individual',
        firstName: 'User',
        lastName: 'Tester',
        email: userEmail,
        document: '00000000000',
        birthdate: '0000-00-00',
        statementDescriptor: 'User Tester Dev',
      },
    ])
    .returning('id')
    .execute()
}

let gatewayBuyer = await paymentsDb
  .selectFrom('GatewayBuyers')
  .select('id')
  .where('buyerId', '=', buyer.id)
  .executeTakeFirst()

if (!gatewayBuyer) {
  ;[gatewayBuyer] = await paymentsDb
    .insertInto('GatewayBuyers')
    .values([
      {
        id: randomUUID(),
        externalId: 'dev',
        buyerId: buyer.id,
        gatewayId: gateway.id,
      },
    ])
    .returning('id')
    .execute()
}

let gatewaySeller = await paymentsDb
  .selectFrom('GatewaySellers')
  .select('id')
  .where('sellerId', '=', seller.id)
  .where('GatewaySellers.deletedAt', 'is', null)
  .executeTakeFirst()

if (!gatewaySeller) {
  ;[gatewaySeller] = await paymentsDb
    .insertInto('GatewaySellers')
    .values([
      {
        id: randomUUID(),
        externalId: 'dev',
        isActive: true,
        rate: 100,
        sellerId: seller.id,
        gatewayId: gateway.id,
      },
    ])
    .returning('id')
    .execute()
}

const transaction = await paymentsDb
  .selectFrom('Transactions')
  .select('id')
  .where('gatewayBuyerId', '=', gatewayBuyer.id)
  .where('offerId', '=', offer.id)
  .executeTakeFirst()

if (!transaction) {
  await paymentsDb
    .insertInto('Transactions')
    .values([
      {
        id: randomUUID(),
        externalId: 'dev',
        amount: 1,
        status: 'paid',
        gatewayBuyerId: gatewayBuyer.id,
        gatewaySellerId: gatewaySeller.id,
        type: 'pix',
        offerId: offer.id,
        orderBumpIds: [],
      },
    ])
    .execute()
}
