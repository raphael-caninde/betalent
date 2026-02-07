let projectId = ''
let projectSlug = ''
let projectName = ''
let baseUrl = ''

beforeEach(() => {
  cy.login()
  cy.createProject(undefined, ({ id, slug, name }) => {
    projectId = id
    projectSlug = slug
    projectName = name
    baseUrl = '/domains'
  })
})

after(() => {
  cy.deleteProject({ id: projectId, slug: projectSlug })
})

describe('Domain', () => {
  it('should buy a domain successfully', () => {
    cy.intercept('GET', `${baseUrl}/buy`).as('navigate-to-buy-domain')
    cy.intercept('GET', 'https://api.goentri.com/providers').as('open-modal-entri')

    cy.visit(baseUrl)
    cy.contains('Comprar domínio').click()
    cy.wait('@navigate-to-buy-domain').its('response.statusCode').should('eq', 200)
    cy.get('[data-cy="select-project"]').click()
    cy.get('[role="option"]').contains(projectName).click()
    cy.typeIntoInput('domain', 'meudominio.com')
    cy.submitForm()
    cy.wait('@open-modal-entri').its('response.statusCode').should('eq', 200)
  })

  it('should create a domain successfully', () => {
    cy.intercept('GET', `${baseUrl}/create`).as('navigate-to-create-domain')
    cy.intercept('GET', 'https://api.goentri.com/providers').as('open-modal-entri')

    cy.visit(baseUrl)
    cy.contains('Adicionar domínio').click()
    cy.wait('@navigate-to-create-domain').its('response.statusCode').should('eq', 200)
    cy.typeIntoInput('domain', 'www.meudominio.com')
    cy.submitForm()
    cy.wait('@open-modal-entri').its('response.statusCode').should('eq', 200)
  })

  // it('should unlink a domain successfully', () => {
  //   cy.visit(baseUrl)
  //   cy.get(`[id="domain-${projectId}"]`).then((element) => {
  //     const domainId = element.attr('data-cy').substring(12)

  //     cy.get(`[data-cy="domain-name-${domainId}"]`).as('name')
  //     cy.get(`[data-cy="domain-settings-${domainId}"]`).click()
  //     cy.contains('Desvincular').click()
  //     cy.get('@name').then((element) => {
  //       const name = element.text()

  //       cy.get('input[id="name"]').type(name)
  //       cy.get('button').contains('Desvincular').click()
  //       cy.contains('Domínio desvinculado')
  //     })
  //   })
  // })

  // it('should bind a domain successfully', () => {
  //   cy.intercept('PUT', `/api${baseUrl}/50a1f5ea-513d-43b7-a968-8f8afb9870c4`).as('domain-bind')

  //   cy.visit(baseUrl)
  //   cy.get('[data-cy="domain-settings-50a1f5ea-513d-43b7-a968-8f8afb9870c4"]').click()
  //   cy.contains('Vincular').click()
  //   cy.get('[data-cy="projects"]').click()
  //   cy.get('[role="option"]').contains(projectName).click()
  //   cy.get('[data-cy="bind"]').click()
  //   cy.wait('@domain-bind').its('response.statusCode').should('eq', 200)
  //   cy.contains('Domínio vinculado')
  // })

  // it('should delete a domain successfully', () => {
  //   cy.visit(baseUrl)
  //   cy.get('[data-cy="domain-name-50a1f5ea-513d-43b7-a968-8f8afb9870c4"]').as('name')
  //   cy.get('[data-cy="domain-settings-50a1f5ea-513d-43b7-a968-8f8afb9870c4"]').click()
  //   cy.contains('Excluir').click()
  //   cy.get('@name').then((element) => {
  //     const name = element.text()

  //     cy.get('input[id="name"]').type(name)
  //     cy.get('button').contains('Excluir').click()
  //     cy.contains('Domínio removido')
  //   })
  // })
})
