import { defineConfig } from 'orval'

// Disables https certificate validation
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

export default defineConfig({
  crm: {
    input: {
      target: 'https://crm.clickmax.localhost/openapi.json',
      validation: false,
    },
    output: {
      mode: 'split',
      client: 'axios-functions',
      target: './query/crm.ts',
      override: {
        mutator: {
          path: './query/requester.js',
          name: 'crmInstance',
        },
      },
    },
  },
  products: {
    input: {
      target: 'https://products.clickmax.localhost/openapi.json',
      validation: false,
    },
    output: {
      mode: 'split',
      client: 'axios-functions',
      target: './query/products.ts',
      override: {
        mutator: {
          path: './query/requester.js',
          name: 'productsInstance',
        },
      },
    },
  },
  payments: {
    input: {
      target: 'https://api-payments.clickmax.localhost/openapi.json',
      validation: false,
    },
    output: {
      mode: 'split',
      client: 'axios-functions',
      target: './query/payments.ts',
      override: {
        mutator: {
          path: './query/requester.js',
          name: 'paymentsInstance',
        },
      },
    },
  },
  workflow: {
    input: {
      target: 'https://flows-api.clickmax.localhost/openapi.json',
      validation: false,
    },
    output: {
      mode: 'split',
      client: 'axios-functions',
      target: './query/workflow.ts',
      override: {
        mutator: {
          path: './query/requester.js',
          name: 'workflowInstance',
        },
      },
    },
  },
  affiliates: {
    input: {
      target: 'https://affiliates.clickmax.localhost/openapi.json',
      validation: false,
    },
    output: {
      mode: 'split',
      client: 'axios-functions',
      target: './query/affiliates.ts',
      override: {
        mutator: {
          path: './query/requester.js',
          name: 'affiliatesInstance',
        },
      },
    },
  },
  hermes: {
    input: {
      target: 'https://hermes.clickmax.localhost/openapi.json',
      validation: false,
    },
    output: {
      mode: 'split',
      client: 'axios-functions',
      target: './query/hermes.ts',
      override: {
        mutator: {
          path: './query/requester.js',
          name: 'hermesInstance',
        },
      },
    },
  },
})
