let projectId = ''
let projectSlug = ''
let baseUrl = ''

before(() => {
  cy.login()
  cy.createProject(undefined, ({ id, slug }) => {
    projectId = id
    projectSlug = slug
    baseUrl = `/projects/${slug}/cloakers`
  })
})

beforeEach(() => {
  cy.login()
})

after(() => {
  cy.deleteProject({ id: projectId, slug: projectSlug })
})

describe('Cloaker', () => {
  let cloakerRoute = ''

  it('should create a page successfully', () => {
    cy.createPage({
      projectSlug
    })
  })

  it('should create a cloaker successfully', () => {
    cy.intercept('GET', `${baseUrl}/create`).as('navigate-to-create-cloaker')
    cy.intercept('POST', `/api${baseUrl}`).as('create')
    cy.intercept('GET', `/api/filters/projects/${projectSlug}/pages`).as('get-pages')
    cy.intercept('POST', `/api${baseUrl}`).as('create-cloaker')

    cy.visit(`${baseUrl}`)
    cy.contains('Criar cloaker').click()
    cy.wait('@navigate-to-create-cloaker').its('response.statusCode').should('eq', 200)

    // Campaign
    cy.typeIntoInput('name', `Meu cloaker + ${Date.now()}`)
    cy.typeIntoInput('route', `Minha url + ${Date.now()}`)
    cy.get('[data-cy="domains"]').click()
    cy.get('[role="option"]').contains('ClickMax').click()
    cy.contains('Avançar').click()
    cy.wait('@get-pages').its('response.statusCode').should('eq', 200)

    // Neutral Page
    cy.contains('URL externa').click()
    cy.typeIntoInput('neutralPageUrl', 'https://www.tests.br')
    cy.contains('Avançar').click()

    // Advertising-page
    cy.contains('URL externa').click()
    cy.typeIntoInput('adPageUrl', 'https://www.test.br')
    cy.contains('Desabilitar o botão de voltar').click()
    cy.contains('Avançar').click()

    // Filters
    cy.get('[data-cy="blocked-countries"]').click()
    cy.get('[role="option"]').contains('Angola').click()
    cy.get('[data-cy="android-switch"]').click()
    cy.get('[data-cy="ip-address-input"]').type('255.255.255.255')
    cy.get('[data-cy="blocked-browsers"]').click()
    cy.get('[role="option"]').contains('Chrome').click()
    cy.get('[data-cy="blocked-platforms"]').click()
    cy.get('[role="option"]').contains('Google').click()
    cy.submitForm()
    cy.wait('@create-cloaker').then((data) => {
      const cloaker = data.response.body.cloaker

      cloakerRoute = cloaker.route
    }).its('response.statusCode').should('eq', 200)
    cy.contains('Cloaker criado')
  })

  // Campaign
  it('should edit campaign successfully', () => {
    cy.intercept({ method: 'GET', pathname: '/api/cloakers' }).as('list-cloakers')
    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')
    cy.intercept('PUT', `/api${baseUrl}/${cloakerRoute}`).as('edit-cloaker')

    cy.visit(baseUrl)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.get(`[data-cy="cloaker-options-${cloakerRoute}"]`).click()
    cy.get(`[data-cy="cloaker-settings-${cloakerRoute}"]`).click({ force: true })
    cy.visit(`${baseUrl}/${cloakerRoute}/`)
    cy.typeIntoInput('name', `Meu cloaker + ${Date.now()}`)
    cy.get('[data-cy="domains"]').click()
    cy.get('[role="option"]').contains('ClickMax').click()
    cy.submitForm()
    cy.wait('@edit-cloaker').then((data) => {
      const cloaker = data.response.body.cloaker

      cloakerRoute = cloaker.route
    }).its('response.statusCode').should('eq', 200)
  })

  // Neutral PageUrl
  it('should edit neutral page successfully', () => {
    cy.intercept({ method: 'GET', pathname: '/api/cloakers' }).as('list-cloakers')
    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')

    cy.visit(baseUrl)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.get(`[data-cy="cloaker-options-${cloakerRoute}"]`).click()
    cy.get(`[data-cy="cloaker-settings-${cloakerRoute}"]`).click({ force: true })
    cy.visit(`${baseUrl}/${cloakerRoute}/`)
    cy.visit(`${baseUrl}/${cloakerRoute}/neutral-page`)

    cy.contains('URL externa').click()
    cy.typeIntoInput('neutralPageUrl', 'https://www.tests2.br')
    cy.submitForm()
  })

  // Advertising-page
  it('should edit advertising page successfully', () => {
    cy.intercept({ method: 'GET', pathname: '/api/cloakers' }).as('list-cloakers')
    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')

    cy.visit(baseUrl)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.get(`[data-cy="cloaker-options-${cloakerRoute}"]`).click()
    cy.get(`[data-cy="cloaker-settings-${cloakerRoute}"]`).click({ force: true })
    cy.visit(`${baseUrl}/${cloakerRoute}/`)
    cy.visit(`${baseUrl}/${cloakerRoute}/advertising-page`)

    cy.contains('URL externa').click()
    cy.typeIntoInput('adPageUrl', 'https://www.tests23.br')

    cy.contains('Carregar página e redirecionar').click()
    cy.contains('Habilitar o botão de voltar').click()

    cy.submitForm()
  })

  // Filters
  it('should edit filters successfully', () => {
    cy.intercept({ method: 'GET', pathname: '/api/cloakers' }).as('list-cloakers')
    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')

    cy.visit(baseUrl)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.get(`[data-cy="cloaker-options-${cloakerRoute}"]`).click()
    cy.get(`[data-cy="cloaker-settings-${cloakerRoute}"]`).click({ force: true })
    cy.visit(`${baseUrl}/${cloakerRoute}/`)
    cy.visit(`${baseUrl}/${cloakerRoute}/filters`)

    cy.get('[data-cy="blocked-countries"]').click()
    cy.get('[role="option"]').contains('Brasil').click()
    cy.get('[data-cy="android-switch"]').click()
    cy.get('[data-cy="ip-address-input"]').type('255.255.255.256')
    cy.get('[data-cy="blocked-browsers"]').click()
    cy.get('[role="option"]').contains('Safari').click()
    cy.get('[data-cy="blocked-platforms"]').click()
    cy.get('[role="option"]').contains('Discord').click()
    cy.submitForm()
  })

  it('should inactive successfully', () => {
    cy.intercept('PUT', `/api${baseUrl}/${cloakerRoute}`).as('inactive')

    cy.visit(baseUrl)

    cy.get(`[data-cy="cloaker-options-${cloakerRoute}"]`).click()
    cy.get(`[data-cy="inactive-${cloakerRoute}"]`).click({ force: true })
    cy.get('button').contains('Inativar').click()
  })

  it('should active successfully', () => {
    cy.intercept('PUT', `/api${baseUrl}/${cloakerRoute}`).as('active')

    cy.visit(baseUrl)

    cy.get(`[data-cy="cloaker-options-${cloakerRoute}"]`).click()
    cy.get(`[data-cy="active-${cloakerRoute}"]`).click({ force: true })
    cy.get('button').contains('Ativar').click()
  })

  it('should remove successfully', () => {
    cy.intercept('DELETE', `/api${baseUrl}/${cloakerRoute}`).as('delete')

    cy.visit(baseUrl)

    cy.get(`[data-cy="cloaker-options-${cloakerRoute}"]`).click()
    cy.get(`[data-cy="delete-${cloakerRoute}"]`).click({ force: true })
    cy.get(`[data-cy="cloaker-name-${cloakerRoute}"]`).as('cloaker-name')
    cy.get('@cloaker-name').then((element) => {
      const name = element.text()

      cy.get('input#name').type(name)
      cy.get('button').contains('Excluir').click()
      cy.wait('@delete').its('response.statusCode').should('eq', 200)
      cy.contains('Cloaker removido')
    })
  })
})
