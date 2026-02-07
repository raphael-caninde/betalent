import { defineConfig } from 'cypress'

export default defineConfig({
  projectId: 'iaobw4',
  retries: {
    runMode: 3,
  },
  env: {
    cookieName: 'AOANOQ9Oxt',
    user: {
      email: 'teste@clickmax.io',
      password: '123456aB!'
    },
    user2: {
      email: 'teste2@clickmax.io',
      password: '123456aB!'
    }
  },
  e2e: {
    baseUrl: 'http://localhost:3000',
    setupNodeEvents (on, config) {
      // implement node event listeners here
    },
    chromeWebSecurity: false
  },

  component: {
    devServer: {
      framework: 'next',
      bundler: 'webpack',
    },
  },
})
