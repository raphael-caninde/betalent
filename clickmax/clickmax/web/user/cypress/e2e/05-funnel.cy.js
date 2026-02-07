let projectId = ''
let projectSlug = ''
let baseUrl = ''

before(() => {
  cy.login()
  cy.createProject(undefined, ({ id, slug }) => {
    projectId = id
    projectSlug = slug
    baseUrl = `/projects/${projectSlug}/funnels`
  })
})

after(() => {
  cy.login()
  cy.deleteProject({ id: projectId, slug: projectSlug })
})

describe('Funnel', () => {
  let funnelPath = ''
  let newFunnelPath = ''
  let firstPageId = ''
  let firstPageSlug = ''
  let copyFunnelUrl = ''

  it('should create a funnel successfully', () => {
    cy.intercept('GET', `${baseUrl}/templates`).as('navigate-to-create-funnel1')
    cy.intercept('GET', `${baseUrl}/templates/create`).as('navigate-to-create-funnel2')
    cy.intercept('POST', `/api${baseUrl}`).as('create-funnel')

    cy.get(`[data-cy="project-card-${projectId}"]`).click()
    cy.url().should('contain', projectSlug)
    cy.contains('Criar funil').click({ force: true })
    cy.wait('@navigate-to-create-funnel1')
    cy.contains('Funil em branco').click({ force: true })
    cy.wait('@navigate-to-create-funnel2')
    cy.typeIntoInput('name', `Meu funil + ${Date.now()}`)
    cy.get('[data-cy="select-category"]').click()
    cy.get('[role="option"]').contains('PLR').click()
    cy.submitForm()
    cy.wait('@create-funnel').then((data) => {
      const funnel = data.response.body.funnel

      funnelPath = funnel.path
      newFunnelPath = `${funnel.path}-editado`
    }).its('response.statusCode').should('eq', 200)
  })

  it('should active a funnel successfully', () => {
    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')
    cy.intercept({ method: 'GET', pathname: '/api/projects' }).as('list-projects')
    cy.intercept('PUT', `/api${baseUrl}/${funnelPath}`).as('active-funnel')

    cy.login()

    cy.visit(baseUrl)
    cy.wait('@list-projects').its('response.statusCode').should('eq', 200)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.url().should('contain', projectSlug)
    cy.get(`[data-cy="funnel-options-${funnelPath}"]`).click()
    cy.get(`[data-cy="funnel-active-${funnelPath}"]`).click({ force: true })
    cy.get('button').contains('Ativar').click()
    cy.contains('Funil ativo')
  })

  it('should inactive a funnel successfully', () => {
    cy.intercept({ method: 'GET', pathname: '/api/projects' }).as('list-projects')
    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')
    cy.intercept('PUT', `/api${baseUrl}/${funnelPath}`).as('inactive-funnel')

    cy.login()

    cy.visit(baseUrl)
    cy.wait('@list-projects').its('response.statusCode').should('eq', 200)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.url().should('contain', projectSlug)
    cy.get(`[data-cy="funnel-options-${funnelPath}"]`).click()
    cy.get(`[data-cy="funnel-inactive-${funnelPath}"]`).click({ force: true })
    cy.get('button').contains('Inativar').click()
    cy.contains('Funil inativo')
  })

  it('should create first node', () => {
    const editorUrl = `${baseUrl}/${funnelPath}/editor`

    cy.login()

    cy.createNode({
      editorUrl,
      projectSlug,
      triggerSelector: '[data-cy="add-first-node-button"]',
      onCreate: (page) => {
        firstPageId = page.id
        firstPageSlug = page.slug
      }
    })
  })

  it('should create upsell node', () => {
    const editorUrl = `${baseUrl}/${funnelPath}/editor`

    cy.login()

    cy.createNode({
      editorUrl,
      projectSlug,
      triggerSelector: `[data-cy="add-upsell-${firstPageId}"]`,
    })
  })

  it('should create downsell node', () => {
    const editorUrl = `${baseUrl}/${funnelPath}/editor`

    cy.login()

    cy.createNode({
      editorUrl,
      projectSlug,
      triggerSelector: `[data-cy="add-downsell-${firstPageId}"]`,
    })
  })

  it('should create a upsell between nodes', () => {
    const editorUrl = `${baseUrl}/${funnelPath}/editor`

    cy.login()

    cy.createNode({
      editorUrl,
      projectSlug,
      triggerSelector: '[data-cy="add-between-nodes"]',
    })
  })

  it('should edit page script', () => {
    const editorUrl = `${baseUrl}/${funnelPath}/editor`

    cy.login()
    cy.visit(editorUrl)
    cy.get(`[data-cy="node-options-${firstPageId}"]`).click()
    cy.get(`[data-cy="node-script-${firstPageId}"]`).click()
    cy.get('textarea[name="script"]').type('script')
    cy.intercept('PUT', `/api/projects/${projectSlug}/pages/${firstPageSlug}`).as('edit-script')
    cy.get('button[type="submit"]').click()
    cy.wait('@edit-script').its('response.statusCode').should('eq', 200)
  })

  it('should edit page seo', () => {
    const editorUrl = `${baseUrl}/${funnelPath}/editor`

    cy.login()
    cy.visit(editorUrl)
    cy.get(`[data-cy="node-options-${firstPageId}"]`).click()
    cy.get(`[data-cy="node-seo-${firstPageId}"]`).click()
    cy.get('textarea[name="seoDescription"]').type('description')
    cy.intercept('PUT', `/api/projects/${projectSlug}/pages/${firstPageSlug}`).as('edit-seo')
    cy.get('button[type="submit"]').click()
    cy.wait('@edit-seo').its('response.statusCode').should('eq', 200)
  })

  it('should to replace page successfully', () => {
    const editorUrl = `${baseUrl}/${funnelPath}/editor`

    cy.login()
    cy.visit(editorUrl)
    cy.get(`[data-cy="node-options-${firstPageId}"]`).click()
    cy.get(`[data-cy="replace-page-${firstPageId}"]`).click()
    cy.get('[data-cy="blank-template"]').click()
    cy.get('[data-cy="change-page"]').click()
    cy.typeIntoInput('name', `Minha Pagina + ${Date.now()}`)
    cy.get('[data-cy="select-page-type"]').click()
    cy.get('[role="option"]').contains('Presell').click()
    cy.get('button[type="submit"]').click()
  })

  it('should verify funnel thumb successfully', () => {
    cy.fixture('thumb').then((json) => {
      cy.visit(json.url)
    })
    cy.get('[data-cy="node-funnel"]').should('be.visible')
    cy.get('[data-cy="node-funnel"]').should('have.length.gt', 0)
  })

  it('should copy the funnel url successfully', () => {
    cy.intercept({ method: 'GET', pathname: '/api/projects' }).as('list-projects')
    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')
    cy.intercept('GET', `/api${baseUrl}/${funnelPath}`).as('export-funnel')

    cy.login()

    cy.visit(baseUrl)
    cy.wait('@list-projects').its('response.statusCode').should('eq', 200)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.url().should('contain', projectSlug)
    cy.get(`[data-cy="funnel-options-${funnelPath}"]`).click()
    cy.get(`[data-cy="funnel-share-${funnelPath}"]`).click({ force: true })
    cy.get('[data-cy="button-copy"]').click()
    cy.contains('Link copiado!')
    cy.get('[data-cy="link-url"]').then((element) => {
      const url = element.text()
      copyFunnelUrl = url

      cy.window().then((win) => {
        win.navigator.clipboard.readText().then((text) => {
          expect(text).to.eq(url)
        })
      })
    })
  })

  it('should share funnel by email successfully', () => {
    cy.intercept({ method: 'GET', pathname: '/api/projects' }).as('list-projects')
    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')
    cy.intercept('GET', `/api${baseUrl}/${funnelPath}`).as('export-funnel')

    cy.login()

    cy.visit(baseUrl)
    cy.wait('@list-projects').its('response.statusCode').should('eq', 200)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.url().should('contain', projectSlug)
    cy.get(`[data-cy="funnel-options-${funnelPath}"]`).click()
    cy.get(`[data-cy="funnel-share-${funnelPath}"]`).click({ force: true })
    cy.typeIntoInput('email', 'test@test.com')
    cy.get('[data-cy="button-send-email"]').click()
    cy.contains('Enviado!')
  })

  it('should edit a funnel successfully', () => {
    cy.login()

    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')
    cy.intercept('GET', `${baseUrl}/${funnelPath}`).as('navigate-to-funnel')
    cy.intercept('PUT', `/api${baseUrl}/${funnelPath}`).as('edit-funnel')

    cy.visit(baseUrl)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.url().should('contain', projectSlug)
    cy.get(`[data-cy="funnel-options-${funnelPath}"]`).click()
    cy.get(`[data-cy="funnel-edit-${funnelPath}"]`).click({ force: true })
    cy.wait('@navigate-to-funnel')
    cy.typeIntoInput('name', '{moveToEnd} editado')
    cy.contains('Não publicado').click()
    cy.submitForm()
    cy.wait('@edit-funnel').its('response.statusCode').should('eq', 200)
    cy.contains('Funil editado')
  })

  it('should import funnel successfully', () => {
    const user = Cypress.env().user2
    cy.visit('/login')
    cy.login(user.email, user.password)
    cy.createProject()

    cy.visit(copyFunnelUrl)
    cy.get('[data-cy="import-funnel"]').click()
    cy.contains('Selecione para qual projeto você quer importar o funil.')
    cy.get('[data-cy="new-project"]').click()
    cy.typeIntoInput('name', `Projeto de importação + ${Date.now()}`)
    cy.get('[data-cy="import-funnel"]').click()
    cy.wait('@list-projects').its('response.statusCode').should('eq', 200)
  })

  it('should remove a funnel successfully', () => {
    cy.login()

    cy.intercept({ method: 'GET', pathname: `/api${baseUrl}` }).as('list')

    cy.visit(baseUrl)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.url().should('contain', projectSlug)
    cy.get(`[data-cy="funnel-options-${newFunnelPath}"]`).click()
    cy.get(`[data-cy="funnel-remove-${newFunnelPath}"]`).click({ force: true })
    cy.get(`[data-cy="funnel-name-${newFunnelPath}"]`).as('funnel-name')
    cy.get('@funnel-name').then((element) => {
      const name = element.text()

      cy.get('input[id="name"]').type(name)
      cy.get('button').contains('Excluir').click()
      cy.contains('Funil removido')
    })
  })
})
