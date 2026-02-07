beforeEach(() => {
  cy.login()
})

const env = Cypress.env()

describe('Profile', () => {
  it('should edit personal data', () => {
    cy.intercept('GET', '/api/users/me').as('user')
    cy.intercept('PUT', '/api/users/**').as('edit')

    cy.visit('/profile')

    cy.wait('@user').its('response.statusCode').should('eq', 200)
    cy.typeIntoInput('name', '{moveToEnd} Dev')
    cy.typeIntoInput('phone', '99999999999')
    cy.submitForm()
    cy.wait('@edit').its('response.statusCode').should('eq', 200)
    cy.contains('Dados atualizados')
  })

  it('should change avatar', () => {
    cy.intercept('GET', '/api/users/me').as('user')
    cy.intercept('PUT', '/api/users/**/image').as('upload-image')
    cy.visit('/profile')

    cy.wait('@user').its('response.statusCode').should('eq', 200)
    cy.get('[data-cy="edit-file"]').click()
    cy.uploadFile('avatar.png', '[for="dropzone-file"]')
    cy.wait('@upload-image').its('response.statusCode').should('eq', 200)
  })

  it('should remove avatar', () => {
    cy.intercept('GET', '/api/users/me').as('user')
    cy.intercept('DELETE', '/api/users/**/image').as('remove-image')
    cy.visit('/profile')

    cy.wait('@user').its('response.statusCode').should('eq', 200)
  })

  it('should change password', () => {
    cy.intercept('GET', '/api/users/me').as('user')
    cy.intercept('PUT', '/api/change-password').as('change-password')

    cy.visit('/profile')

    cy.get('#current-pass').type(env.user.password)
    cy.get('#password').type(env.user.password)
    cy.get('#confirm-password').type(env.user.password)
    cy.get('button').contains('Redefinir senha').click()
    cy.wait('@change-password').its('response.statusCode').should('eq', 200)
    cy.contains('Senha atualizada')
  })
})
