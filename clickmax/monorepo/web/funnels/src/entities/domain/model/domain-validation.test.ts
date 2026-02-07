import sinon from 'sinon'
import { expect, it } from 'vitest'
import type { RefinementCtx } from 'zod'
import { domainRepository } from '../api/domain-repository.js'
import { slugRefineValidation, slugValidation } from './domain-validations.js'

it('should validate slug correctly', () => {
  const result = slugValidation.safeParse('clickmaxV2')
  expect(result.success).toBeFalsy()
})

it('should not check if slug already exists if domainId is not given', async () => {
  const domainRepositoryMock = sinon.mock(domainRepository)
  domainRepositoryMock.expects('validateSlug').never()
  await slugRefineValidation({ errorPath: 'slug' }, { addIssue() {}, path: [] })
  domainRepositoryMock.verify()
  domainRepositoryMock.restore()
})

it('should not check if slug already exists if slug is not given', async () => {
  const domainRepositoryMock = sinon.mock(domainRepository)
  domainRepositoryMock.expects('validateSlug').never()
  await slugRefineValidation({ errorPath: 'slug', domainId: 'id' }, { addIssue() {}, path: [] })
  domainRepositoryMock.verify()
  domainRepositoryMock.restore()
})

it('should check if slug already exists successfully', async () => {
  const context: RefinementCtx = {
    addIssue() {},
    path: [],
  }
  const domainRepositoryMock = sinon.mock(domainRepository)
  const addIssueSpy = sinon.spy(context, 'addIssue')
  domainRepositoryMock.expects('validateSlug').once()
  await slugRefineValidation(
    { errorPath: 'slug', domainId: 'domainId', slug: 'slug' },
    { addIssue() {}, path: [] },
  )
  expect(addIssueSpy.called).toBeFalsy()
  domainRepositoryMock.verify()
  domainRepositoryMock.restore()
  addIssueSpy.restore()
})

it('should check if slug already exists and add error into the context', async () => {
  const context: RefinementCtx = {
    addIssue() {},
    path: [],
  }
  const domainRepositoryMock = sinon.mock(domainRepository)
  const addIssueSpy = sinon.spy(context, 'addIssue')
  domainRepositoryMock
    .expects('validateSlug')
    .once()
    .callsFake(() => {
      throw new Error()
    })
  await slugRefineValidation({ errorPath: 'slug', domainId: 'domainId', slug: 'slug' }, context)
  domainRepositoryMock.verify()
  expect(addIssueSpy.calledOnce).toBeTruthy()
  expect(
    addIssueSpy.calledWith({
      code: 'custom',
      message: 'common.schemas.slug.alreadyExists',
      path: ['slug'],
    }),
  ).toBeTruthy()
  domainRepositoryMock.restore()
  addIssueSpy.restore()
})
