let projectSlug = ''
let projectId = ''
let pageSlug = ''
let baseUrl = ''
let newPageSlug = ''

before(() => {
  cy.login()
  cy.createProject(undefined, ({ id, slug }) => {
    projectSlug = slug
    projectId = id
    baseUrl = `/projects/${slug}/pages`
  })
})

beforeEach(() => {
  cy.login()
})

after(() => {
  cy.deleteProject({ id: projectId, slug: projectSlug })
})

describe('Page', () => {
  it('should create a page successfully', () => {
    cy.createPage({
      baseUrl,
      projectSlug,
      onCreate: (page) => {
        pageSlug = page.slug
        newPageSlug = `${page.slug}-editado`
      }
    })
  })

  it('should duplicate page successfully', () => {
    cy.intercept({
      method: 'GET',
      pathname: `/api/projects/${projectSlug}/pages`
    }).as('list')
    cy.intercept('GET', `/api${baseUrl}/${pageSlug}/duplicate`).as('duplicate')

    cy.visit(`/projects/${projectSlug}/pages`)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.get(`[data-cy="page-options-${pageSlug}"]`).click()
    cy.get(`[data-cy="page-duplicate-${pageSlug}"]`).click()
    cy.get('button').contains('Duplicar').click()
    cy.wait('@duplicate').its('response.statusCode').should('eq', 200)
    cy.contains('Página duplicada')
  })

  it('should edit page properties successfully', () => {
    cy.intercept('GET', '/api/projects').as('list-projects')
    cy.intercept({
      method: 'GET',
      pathname: `/api/projects/${projectSlug}/pages`
    }).as('list')
    cy.intercept('GET', `${baseUrl}/${pageSlug}`).as('navigate-to-edit-properties')
    cy.intercept('PUT', `/api${baseUrl}/${pageSlug}`).as('edit-properties')

    cy.visit(`/projects/${projectSlug}/pages`)
    cy.wait('@list-projects').its('response.statusCode').should('eq', 200)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.get(`[data-cy="page-options-${pageSlug}"]`).click()
    cy.get(`[data-cy="page-edit-properties-${pageSlug}"]`).click()
    cy.wait('@navigate-to-edit-properties').its('response.statusCode').should('eq', 200)
    cy.typeIntoInput('name', '{moveToEnd} editado')
    cy.typeIntoTextArea('description', '{moveToEnd} editado')
    cy.submitForm()
    cy.wait('@edit-properties').its('response.statusCode').should('eq', 200)
    cy.contains('Página editada')
  })

  it('should edit page seo successfully', () => {
    cy.intercept('GET', `${baseUrl}/${newPageSlug}/seo`).as('navigate-to-edit-seo')
    cy.intercept('PUT', `/api${baseUrl}/${newPageSlug}`).as('edit-seo')

    cy.visit(`${baseUrl}/${newPageSlug}/seo`)

    cy.wait('@navigate-to-edit-seo').its('response.statusCode').should('eq', 200)
    cy.get('textarea[name="seoDescription"]').type('description')
    cy.submitForm()
    cy.wait('@edit-seo').its('response.statusCode').should('eq', 200)
    cy.contains('Página editada')
  })

  it('should edit page script successfully', () => {
    cy.intercept('GET', `${baseUrl}/${newPageSlug}/script`).as('navigate-to-edit-script')
    cy.intercept('PUT', `/api${baseUrl}/${newPageSlug}`).as('edit-script')

    cy.visit(`${baseUrl}/${newPageSlug}/script`)

    cy.wait('@navigate-to-edit-script').its('response.statusCode').should('eq', 200)
    cy.get('textarea[name="script"]').type('script')
    cy.submitForm()
    cy.wait('@edit-script').its('response.statusCode').should('eq', 200)
    cy.contains('Página editada')
  })

  it('should remove page successfully', () => {
    cy.intercept({ method: 'GET', pathname: '/api/projects' }).as('list-projects')
    cy.intercept({
      method: 'GET',
      pathname: `/api/projects/${projectSlug}/pages`
    }).as('list')
    cy.intercept('DELETE', `/api${baseUrl}/${newPageSlug}`).as('delete')

    cy.visit(`/projects/${projectSlug}/pages`)
    cy.wait('@list').its('response.statusCode').should('eq', 200)
    cy.wait('@list-projects').its('response.statusCode').should('eq', 200)
    cy.get(`[data-cy="page-name-${newPageSlug}"]`).as('name')
    cy.get(`[data-cy="page-options-${newPageSlug}"]`).click()
    cy.get(`[data-cy="page-delete-${newPageSlug}"]`).click()
    cy.get('@name').then((element) => {
      const name = element.text()

      cy.get('input[id="name"]').type(name)
      cy.get('button').contains('Excluir').click()
      cy.wait('@delete').its('response.statusCode').should('eq', 200)
      cy.contains('Página removida')
    })
  })
})
