describe('Login', () => {
  const user = Cypress.env().user

  it('should login user successfully', () => {
    cy.intercept('POST', '/api/session').as('login')

    cy.visit('/login')

    cy.typeIntoInput('email', user.email)
    cy.typeIntoInput('password', user.password)
    cy.submitForm()

    cy.wait('@login').its('response.headers.set-cookie[0]').should('contain', 'AOANOQ9Oxt')
    cy.visit('/welcome')
  })

  it('should show error when email is invalid', () => {
    cy.visit('/login')

    cy.typeIntoInput('email', 'invalid-email')
    cy.get('[data-cy="error-text"]').should('contain', 'e-mail inválido')
  })

  it('should show error when password is not provided', () => {
    cy.visit('/login')

    cy.typeIntoInput('password', '111111111')
    cy.get('input[name="password"]').clear()

    cy.get('[data-cy="error-text"]').should('contain', 'Insira a sua senha')
  })

  it('should show error when invalid credentials are provided', () => {
    cy.intercept('POST', '/api/session').as('login')

    cy.visit('/login')

    cy.typeIntoInput('email', 'random@email.com')
    cy.typeIntoInput('password', '123456aB!')
    cy.submitForm()

    cy.wait('@login')
    cy.get('[data-cy="error-text"]').should('contain', 'Credenciais inválidas')
  })
})
