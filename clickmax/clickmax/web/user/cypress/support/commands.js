// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands

const user = Cypress.env().user

Cypress.Commands.add('login', (email = user.email, password = user.password) => {
  cy.session([email, password], () => {
    cy.visit('/login')

    cy.get('input[name="email"]').type(email)
    cy.get('input[name="password"]').type(password)
    cy.intercept('POST', '/api/session').as('login')
    cy.get('button[type="submit"]').click()
    cy.wait('@login')
  })
})

Cypress.Commands.add('createProject', (name = `Meu Projeto + ${Date.now()}`, onCreate) => {
  cy.intercept('GET', '/api/projects').as('list-projects')
  cy.visit('/projects/create')
  cy.get('input[name="name"]').type(name)
  cy.intercept('POST', '/api/projects').as('create-project')
  cy.get('button[type="submit"]').click()
  cy.wait('@create-project').then((data) => {
    const { id, slug, name } = data.response.body.project
    onCreate?.({ id, slug, name })
  }).its('response.statusCode').should('eq', 200)
  cy.wait('@list-projects')
  cy.url().should('contain', 'project')
})

Cypress.Commands.add('deleteProject', ({ id, slug }) => {
  cy.url().then((url) => {
    if (url.split('/projects').filter(Boolean).length > 1 || url === 'about:blank' || url.split('/domains').filter(Boolean).length > 1) {
      cy.intercept('GET', '/api/projects').as('list-projects')
      cy.visit('/projects')
      cy.wait('@list-projects').its('response.statusCode').should('eq', 200)
    }
  })

  cy.get(`[data-cy="project-card-name-${id}"]`).as('project-name')
  cy.get(`button[data-cy="project-card-dropdown-${id}"]`).click({ force: true })
  cy.get(`[data-cy="project-remove-${id}"]`).click({ force: true })

  cy.get('@project-name').then((element) => {
    const name = element.text()
    cy.get('[data-cy="delete-project-input"]').type(name)
    cy.intercept('DELETE', `/api/projects/${slug}`).as('delete-project')
    cy.get('[data-cy="delete-project-button"]').click({ force: true })

    cy.wait('@delete-project').its('response.statusCode').should('eq', 200)
    cy.contains('Projeto removido')
  })
})

Cypress.Commands.add('createNode', ({
  name = `Meu Node + ${Date.now()}`,
  editorUrl,
  projectSlug,
  triggerSelector,
  onCreate = page => undefined
}) => {
  cy.intercept('GET', `/api${editorUrl}`).as('list-editor')
  cy.intercept('POST', `/api/projects/${projectSlug}/pages`).as('create-page')
  cy.intercept('POST', `/api${editorUrl}`).as('create-node')

  cy.visit(editorUrl)
  cy.wait('@list-editor').its('response.statusCode').should('eq', 200)
  cy.get(triggerSelector).first().click({ force: true })
  cy.get('[data-cy="blank-template"]').click()
  cy.get('[data-cy="add-page"]').click()
  cy.get('input[name="name"]').type(name)
  cy.get('[data-cy="select-page-type"]').click()
  cy.get('[role="option"]').contains('Presell').click()
  cy.get('button[type="submit"]').click()
  cy.wait('@create-page').then((data) => {
    onCreate(data.response.body.page)
  }).its('response.statusCode').should('eq', 200)
  cy.wait('@create-node').its('response.statusCode').should('eq', 200)
})

Cypress.Commands.add('selectOption', (dropdownSelector, optionLabel) => {
  cy.get(dropdownSelector).click()
  cy.get('[role="option"]').contains(optionLabel).click()
})

Cypress.Commands.add('uploadFile', (fileName, selector) => {
  cy.get(selector).selectFile(`cypress/fixtures/${fileName}`, { action: 'drag-drop' })
})

Cypress.Commands.add('typeIntoInput', (name, value) => {
  cy.get(`input[name="${name}"]`).type(value)
})

Cypress.Commands.add('typeIntoTextArea', (name, value) => {
  cy.get(`textarea[name="${name}"]`).type(value)
})

Cypress.Commands.add('submitForm', () => {
  cy.get('button[type="submit"]').click()
})

Cypress.Commands.add('createPage', ({ projectSlug, onCreate = () => undefined }) => {
  const baseUrl = `/projects/${projectSlug}/pages`

  cy.intercept('GET', `${baseUrl}/templates`).as('navigate-to-select-template')
  cy.intercept('GET', `${baseUrl}/templates/create`).as('navigate-to-create-page')
  cy.intercept('POST', `/api${baseUrl}`).as('create-page')

  cy.visit(`/projects/${projectSlug}/pages`)

  cy.contains('Nova página').click()
  cy.wait('@navigate-to-select-template').its('response.statusCode').should('eq', 200)

  cy.get('[data-cy="blank-template"]').click()
  cy.wait('@navigate-to-create-page').its('response.statusCode').should('eq', 200)

  cy.typeIntoInput('name', `Minha página + ${Date.now()}`)
  cy.get('[data-cy="type"]').click()
  cy.get('[role="option"]').contains('Presell').click()
  cy.submitForm()
  cy.wait('@create-page').then((data) => {
    const page = data.response.body.page

    onCreate(page)
  }).its('response.statusCode').should('eq', 200)
  cy.contains('Página criada')
})
