import { DatabaseFastifyPlugin } from '@shared/database/plugin.js'
import { IdSchema, Uuid } from '@shared/database/utils.js'
import { FastifyPlugin } from '@shared/http/fastify-plugin.js'
import { catchError } from '@shared/lib/catch-errors.js'
import { csvReader } from '@shared/lib/csv-reader.js'
import { Type } from '@sinclair/typebox'
import type { FastifyInstance } from 'fastify'
import { GroupDao } from './dao/group-dao.js'
import { OrganizationDao } from './dao/organization-dao.js'
import { PermissionDao } from './dao/permission-dao.js'
import { UserDao } from './dao/user-dao.js'
import {
  EmailAlreadyExists,
  GroupNotFound,
  OrganizationNotFound,
  OrganizationUserNotFound,
  PasswordMismatch,
  UserAlreadyExists,
  UserNotFound,
  WrongPassword,
} from './exceptions.js'
import type { createUserByFileModel } from './models.js'
import {
  ChangePasswordSchema,
  CreateOrganizationSchema,
  CreateOrganizationUserSchema,
  CreateUserSchema,
  GroupResponseSchema,
  HtmlResponseSchema,
  LoginBodySchema,
  OrganizationResponseSchema,
  OrganizationUserResponseSchema,
  UpdateOrganizationSchema,
  UpdateOrganizationUserGroupSchema,
  UpdateUserSchema,
  UserResponseSchema,
  createUserByFileResponseSchema,
} from './schemas.js'
import { AuthenticationService } from './services/authentication-service.js'
import { GroupService } from './services/group-service.js'
import { OrganizationService } from './services/organization-service.js'
import { UserService } from './services/user-service.js'

export interface IdentityFastifyInstance extends FastifyInstance {}

export class IdentityFastifyPlugin extends FastifyPlugin<IdentityFastifyInstance> {
  override dependencies = [DatabaseFastifyPlugin.name]

  protected override async plugin(scope: IdentityFastifyInstance) {
    const userDao = new UserDao(scope.db)
    const permissionDao = new PermissionDao(scope.db)
    const organizationDao = new OrganizationDao(scope.db)
    const groupDao = new GroupDao(scope.db)

    const userService = new UserService(userDao)
    const authenticationService = new AuthenticationService()
    const organizationService = new OrganizationService(organizationDao, userDao, groupDao)
    const groupService = new GroupService(groupDao, permissionDao, organizationDao)
    scope.post(
      '/login',
      {
        schema: {
          tags: ['identity'],
          body: LoginBodySchema,
          response: {
            200: Type.Object({
              token: Type.String(),
            }),
          },
        },
      },
      async (req, reply) => {
        const { email, password } = req.body
        const [userError, user] = await catchError(userService.getUserByEmail(email), [
          UserNotFound,
        ])

        if (userError) {
          return reply.badRequest('authentication-failed')
        }

        const { password: passwordHash, ...userData } = user

        const [error] = await catchError(
          authenticationService.comparePasswords(password, passwordHash),
          [PasswordMismatch],
        )

        if (error) {
          return reply.badRequest('authentication-failed')
        }

        void req.session.setUser(userData)

        const [permissions, organizations, groups] = await Promise.all([
          permissionDao.getUserPermissions(user.id),
          organizationService.getOrganizationsByUserId(user.id),
          groupDao.getByUserID(user.id),
        ])

        await userService.setLogin(user.id)

        void req.session.setPermissions(permissions)
        void req.session.setOrganizations(organizations)
        void req.session.setGroups(groups)

        return reply.send({ token: req.session.token })
      },
    )

    scope.get(
      '/me',
      {
        schema: {
          tags: ['identity'],
          response: {
            200: UserResponseSchema,
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        return reply.send({
          ...req.session.user,
          permissions: req.session.permissions,
          organizations: req.session.organizations,
          groups: req.session.groups,
        })
      },
    )

    scope.post(
      '/user',
      {
        schema: {
          tags: ['identity'],
          body: CreateUserSchema,
          response: {
            201: UserResponseSchema,
          },
        },
        authentication: false,
      },
      async (req, reply) => {
        const body = req.body
        const [error, newUser] = await catchError(userService.createUser(body), [
          EmailAlreadyExists,
        ])

        if (error) {
          return reply.conflict('email-already-exists')
        }
        const { id: userId, firstName: organizationName } = newUser
        await organizationService.createOrganization({ name: organizationName }, userId)

        return reply.send(newUser)
      },
    )

    scope.put(
      '/user/:id',
      {
        schema: {
          tags: ['identity'],
          params: IdSchema,
          body: UpdateUserSchema,
          response: {
            200: UserResponseSchema,
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const body = req.body
        const { id: userId } = req.params

        const [error, newUser] = await catchError(userService.updateUser(userId, body), [
          UserNotFound,
        ])

        if (error) {
          return reply.notFound('user-not-found')
        }

        if (req.session.user.id === userId) {
          void req.session.setUser(newUser)
        }
        return reply.send(newUser)
      },
    )

    scope.delete(
      '/user/:id',
      {
        schema: {
          tags: ['identity'],
          params: IdSchema,
          response: { 204: {} },
        },
        authentication: true,
      },
      async (req, reply) => {
        const { id: userId } = req.params

        const [error] = await catchError(userService.deleteUser(userId), [UserNotFound])

        if (error) {
          return reply.notFound('user-not-found')
        }

        return reply.code(204).send()
      },
    )

    scope.get(
      '/organization',
      {
        schema: {
          tags: ['identity'],
          response: {
            200: Type.Array(OrganizationResponseSchema),
          },
          authentication: true,
        },
      },
      async (_req, reply) => {
        const organizations = await organizationService.getOrganization()
        return reply.send(organizations)
      },
    )

    scope.post(
      '/organization',
      {
        schema: {
          tags: ['identity'],
          body: CreateOrganizationSchema,
          response: {},
        },
        authentication: true,
      },
      async (req, reply) => {
        const body = req.body
        const { id: userId } = req.session.user
        const newOrg = await organizationService.createOrganization(body, userId)
        return reply.send(newOrg)
      },
    )

    scope.put(
      '/organization/:id',
      {
        schema: {
          tags: ['identity'],
          params: IdSchema,
          body: UpdateOrganizationSchema,
          response: {
            200: OrganizationResponseSchema,
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const { id } = req.params
        const body = req.body

        const [error, newUser] = await catchError(
          organizationService.updateOrganization(id, body),
          [OrganizationNotFound],
        )

        if (error) {
          return reply.notFound('organization-not-found')
        }

        reply.send(newUser)
      },
    )

    scope.delete(
      '/organization/:id',
      {
        schema: {
          tags: ['identity'],
          params: IdSchema,
          response: {
            204: {},
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const { id } = req.params

        const [error] = await catchError(organizationService.deleteOrganization(id), [
          OrganizationNotFound,
        ])

        if (error) {
          return reply.badRequest('invalid-organization')
        }

        return reply.code(204).send()
      },
    )

    scope.get(
      '/terms-of-use',
      {
        schema: {
          tags: ['identity'],
          response: {
            200: HtmlResponseSchema,
          },
        },
        authentication: false,
      },
      async (_req, reply) => {
        const termsHTML = await userService.getTermsOfUse()
        return reply.type('text/html').send(termsHTML)
      },
    )

    scope.get(
      '/privacy-policy',
      {
        schema: {
          tags: ['identity'],
          response: {
            200: HtmlResponseSchema,
          },
        },
        authentication: false,
      },
      async (_req, reply) => {
        const privacyPolicyHTML = await userService.getPrivacyPolicy()
        return reply.type('text/html').send(privacyPolicyHTML)
      },
    )

    scope.post(
      '/user/csv',
      {
        schema: {
          tags: ['identity'],
          response: {
            200: createUserByFileResponseSchema,
          },
        },
        authentication: 'internal',
      },
      async (req, reply) => {
        const data = await req.file()
        const result: createUserByFileModel[] = await csvReader(data!)

        const [error, createdData] = await catchError(userService.createUserByFile(result), [
          EmailAlreadyExists,
        ])

        if (error) {
          return reply.conflict('email-already-exists')
        }
        return reply.send(createdData)
      },
    )

    scope.put(
      '/user/change-password',
      {
        schema: {
          tags: ['identity'],
          body: ChangePasswordSchema,
          response: {
            200: {},
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const body = req.body
        const { id: userId } = req.session.user
        const [error] = await catchError(userService.changePassword(userId, body), [
          UserNotFound,
          WrongPassword,
        ])

        if (error && error instanceof WrongPassword) {
          return reply.badRequest('wrong-password')
        }

        if (error && error instanceof UserNotFound) {
          return reply.notFound('user-not-found')
        }
      },
    )

    scope.get(
      '/organization/:id/users',
      {
        schema: {
          tags: ['identity'],
          params: IdSchema,
          response: {
            200: Type.Array(OrganizationUserResponseSchema),
          },
        },
        authentication: {
          throwUnlessCanAnd: [{ action: 'read', subject: 'organization' }],
        },
        paginate: true,
      },

      async (req, reply) => {
        const { id } = req.params
        const [error, users] = await catchError(organizationService.getUsers(id, req.paginate))

        if (error) {
          return reply.internalServerError()
        }

        return reply.paginate(users)
      },
    )

    scope.post(
      '/organization/:id/users',
      {
        schema: {
          tags: ['identity'],
          params: IdSchema,
          body: CreateOrganizationUserSchema,
          response: {
            201: OrganizationUserResponseSchema,
          },
        },
        authentication: {
          throwUnlessCanAnd: [
            { action: 'read', subject: 'organization' },
            { action: 'create', subject: 'user' },
          ],
        },
      },
      async (req, reply) => {
        const { id } = req.params
        const body = req.body
        const [error, organizationUser] = await catchError(organizationService.createUser(body, id))

        if (error && error instanceof UserNotFound) {
          return reply.notFound('user-not-found')
        }

        if (error && error instanceof GroupNotFound) {
          return reply.notFound('group-not-found')
        }

        if (error && error instanceof UserAlreadyExists) {
          return reply.badRequest('user-already-exists')
        }

        return reply.code(201).send(organizationUser)
      },
    )

    scope.delete(
      '/organization/users/:orgUserId',
      {
        schema: {
          tags: ['identity'],
          params: Type.Object({ orgUserId: Uuid }),
          response: {
            204: {},
          },
        },
        authentication: {
          throwUnlessCanAnd: [{ action: 'delete', subject: 'organization' }],
        },
      },
      async (req, reply) => {
        const { orgUserId } = req.params

        const [error] = await catchError(organizationService.deleteUser(orgUserId))

        if (error) {
          return reply.notFound('user-not-found')
        }

        return reply.code(204).send()
      },
    )

    scope.put(
      '/organization/users/:orgUserId',
      {
        schema: {
          tags: ['identity'],
          params: Type.Object({
            orgUserId: Uuid,
          }),
          body: UpdateOrganizationUserGroupSchema,
          response: {
            200: OrganizationUserResponseSchema,
          },
        },
        authentication: {
          throwUnlessCanAnd: [{ action: 'update', subject: 'organization' }],
        },
      },
      async (req, reply) => {
        const { orgUserId } = req.params
        const body = req.body
        const [error, user] = await catchError(organizationService.updateUser(body, orgUserId))

        if (error && error instanceof GroupNotFound) {
          return reply.notFound('group-not-found')
        }

        if (error && error instanceof OrganizationUserNotFound) {
          return reply.notFound('user-not-found')
        }

        return reply.send(user)
      },
    )

    scope.get(
      '/organization/groups',
      {
        schema: {
          tags: ['identity'],
          response: {
            200: Type.Array(GroupResponseSchema),
          },
        },
        authentication: {
          throwUnlessCanAnd: [{ action: 'read', subject: 'organization' }],
        },
      },
      async (_req, reply) => {
        const [error, groups] = await catchError(groupService.get())

        if (error) {
          return reply.internalServerError()
        }

        return reply.send(groups)
      },
    )
  }
}
