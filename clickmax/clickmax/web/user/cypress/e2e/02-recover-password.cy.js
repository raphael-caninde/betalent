import { authResponseMock } from '../mocks/auth'

describe('Recover Password', () => {
  const user = Cypress.env().user

  it('should recover password successfully', () => {
    // send code
    cy.intercept('POST', '/api/send-redefinition').as('send-code')

    cy.visit('/forgot-password')
    cy.typeIntoInput('email', user.email)
    cy.submitForm()
    cy.wait('@send-code').its('response.statusCode').should('eq', 200)

    // verify code
    cy.url().should('contain', 'confirm-code')
    cy.get('input[data-cy="verification-code-otc-input"]').type('123456')
    cy.intercept('POST', '/api/verify-code', authResponseMock).as('verify-code')
    cy.submitForm()
    cy.wait('@verify-code').its('response.statusCode').should('eq', 200)

    // set new password
    cy.url().should('contain', 'new-password')
    cy.typeIntoInput('password', '123456aB!')
    cy.typeIntoInput('confirmPassword', '123456aB!')
    cy.intercept('/api/reset-password', authResponseMock).as('reset-password')
    cy.submitForm()
    cy.wait('@reset-password').its('response.statusCode').should('eq', 200)
  })
})
