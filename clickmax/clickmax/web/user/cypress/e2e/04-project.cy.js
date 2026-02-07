beforeEach(() => {
  cy.login()
})

describe('Project', () => {
  let id = ''
  let slug = ''

  it('should create project successfully', () => {
    cy.createProject(undefined, ({ id: _id, slug: _slug }) => {
      id = _id
      slug = _slug
    })
  })

  it('should edit project thumb and icon', () => {
    cy.intercept('PUT', `/api/projects/${slug}/cover-image`).as('cover-image')
    cy.intercept('PUT', `/api/projects/${slug}/icon-image`).as('icon-image')

    cy.visit(`/projects/${slug}/edit`)

    cy.uploadFile('banner.png', '.changeBanner',)
    cy.wait('@cover-image').its('response.statusCode').should('eq', 200)

    cy.uploadFile('icon.jpg', '.changeIcon',)
    cy.wait('@icon-image').its('response.statusCode').should('eq', 200)
  })

  it('should edit project successfully', () => {
    cy.intercept('GET', '/api/projects').as('list-projects')
    cy.intercept('PUT', '/api/projects/**').as('edit-project')
    cy.intercept('GET', '/projects/**').as('navigate-to-project')

    cy.visit('/projects')
    cy.wait('@list-projects').its('response.statusCode').should('eq', 200)
    cy.get(`button[data-cy="project-card-dropdown-${id}"]`).click({ force: true })
    cy.get(`[data-cy="project-edit-${id}"]`).click({ force: true })

    cy.wait('@navigate-to-project').its('response.statusCode').should('eq', 200)
    cy.typeIntoInput('name', '{moveToEnd} editado')
    cy.submitForm()
    cy.wait('@edit-project').its('response.statusCode').should('eq', 200)
    cy.contains('Projeto editado')
  })

  it('should remove project successfully', () => {
    cy.deleteProject({ id, slug })
  })
})
