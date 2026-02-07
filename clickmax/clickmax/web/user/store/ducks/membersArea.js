import { proxy } from 'valtio'
import * as MembersAreaQuery from '@/query/members-area'
import { MembersAreaApi } from '@/api'

const state = proxy({
  show: {
    data: [],
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  create: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  current: {
    memberAreaId: null
  },
  updateLogoMembersAreaImage: {
    loading: false,
    error: false,
    success: false,
    data: null,
    progress: 0,
  },
  products: {
    data: [],
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  product: {
    data: null,
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  details: {
    data: null,
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  update: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  info: {
    data: null,
  },
  modules: {
    data: [],
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  lessons: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  showLesson: {
    data: null,
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  user: {
    isLoading: false,
    isSuccess: false,
    data: null,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  members: {
    data: [],
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  editMember: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  membersHistory: {
    data: [],
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  membersCourses: {
    data: [],
    pagination: {
      page: 1,
      perPage: 10,
      total: 0,
      totalPages: 0,
    },
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  subscribeMember: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  fileUrl: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
    data: null,
  },
  modulesWithLessons: {
    data: [],
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  createModulesWithLessons: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  editProducts: {
    isLoading: false,
    isSuccess: false,
    /**
     * @type {undefined | ErrorData}
     */
    error: undefined,
  },
  refetch: false,
})

export const membersAreaActions = {
  async generateFileUrls (filename, mimetype) {
    const body = {
      filename,
      mimetype
    }

    const response = await MembersAreaApi.getUrlThumbMembersArea(body)

    if (response.error) {
      state.fileUrl.isSuccess = false
      state.fileUrl.error = response.error
      state.fileUrl.data = null
      return { isSuccess: false, error: response.error }
    }

    state.fileUrl.isSuccess = true
    state.fileUrl.error = null
    state.fileUrl.data = response

    return { isSuccess: state.fileUrl.isSuccess, response }
  },

  async uploadFile (url, file) {
    try {
      const uploadResponse = await fetch(url, {
        method: 'PUT',
        body: file,
      })

      if (uploadResponse.ok) {
        return { isSuccess: true, error: null }
      } else {
        return { isSuccess: false, error: true }
      }
    } catch (error) {
      return { isSuccess: false, error: true }
    }
  },

  async getAllCourses (idMembersArea) {
    state.products.isSuccess = false
    state.products.isLoading = true
    state.products.error = undefined

    const response = await MembersAreaQuery.getAllCourses(idMembersArea)

    if (response.error) {
      state.products.error = response.error
      state.products.isLoading = false

      return { isSuccess: false, error: state.products.error }
    }
    state.products.isSuccess = true
    state.products.isLoading = false
    state.products.data = response

    return { isSuccess: state.show.isSuccess, response }
  },

  async show () {
    state.show.isSuccess = false
    state.show.isLoading = true
    state.show.error = undefined

    const response = await MembersAreaQuery.getMembersAreaFromUser()

    if (response.error) {
      state.show.error = response.error
      state.show.isLoading = false

      return { isSuccess: false, error: state.show.error }
    }
    state.show.isSuccess = true
    state.show.isLoading = false
    state.show.data = response

    return { isSuccess: state.show.isSuccess, response }
  },

  async create (createMembersAreaPayload) {
    state.create.isSuccess = false
    state.create.isLoading = true
    state.create.error = undefined

    const response = await MembersAreaQuery.createMembersArea(createMembersAreaPayload)

    if (response.error) {
      state.create.error = response.error
      state.create.isLoading = false

      return { isSuccess: false, error: state.create.error }
    }
    state.create.isSuccess = true
    state.refetch = true
    state.create.isLoading = false

    return { isSuccess: state.create.isSuccess, response }
  },

  updateIdMembersArea (idMembersArea) {
    state.currentMembersAreaId = idMembersArea
  },

  async getMembersAreaById (idMembersArea) {
    state.details.isSuccess = false
    state.details.isLoading = true
    state.details.error = undefined

    const response = await MembersAreaQuery.getMembersAreaById(idMembersArea)

    if (response.error) {
      state.details.error = response.error
      state.details.isLoading = false

      return { isSuccess: false, error: state.details.error }
    }
    state.details.isSuccess = true
    state.details.isLoading = false
    state.details.data = response
    state.info.data = response

    return { isSuccess: state.details.isSuccess, response }
  },

  async updateMembersArea (idMembersArea, updateMembersAreaPayload) {
    state.update.isSuccess = false
    state.update.isLoading = true
    state.update.error = undefined

    const response = await MembersAreaQuery.updateMembersArea(idMembersArea, updateMembersAreaPayload)

    if (response.error) {
      state.update.error = response.error
      state.update.isLoading = false

      return { isSuccess: false, error: state.update.error }
    }
    state.update.isSuccess = true
    state.refetch = true
    state.update.isLoading = false

    return { isSuccess: state.update.isSuccess, response }
  },

  updateMembersAreaInfo (info) {
    state.info.data = info
  },

  async getCourse (id) {
    state.product.isSuccess = false
    state.product.isLoading = true
    state.product.error = undefined

    const response = await MembersAreaQuery.getCourseById(id)

    if (response.error) {
      state.product.error = response.error
      state.product.isLoading = false

      return { isSuccess: false, error: state.product.error }
    }
    state.product.isSuccess = true
    state.product.isLoading = false
    state.product.data = response

    return { isSuccess: state.product.isSuccess, response }
  },

  async createCourse (createCoursePayload) {
    state.product.isSuccess = false
    state.product.isLoading = true
    state.product.error = undefined

    const response = await MembersAreaQuery.createCourse(createCoursePayload)

    if (response.error) {
      state.product.error = response.error
      state.product.isLoading = false

      return { isSuccess: false, error: state.product.error }
    }
    state.product.isSuccess = true
    state.refetch = true
    state.product.isLoading = false

    return { isSuccess: state.product.isSuccess, response }
  },

  async updateCourse (id, updateCoursePayload) {
    state.product.isSuccess = false
    state.product.isLoading = true
    state.product.error = undefined

    const response = await MembersAreaQuery.updateCourse(id, updateCoursePayload)

    if (response.error) {
      state.product.error = response.error
      state.product.isLoading = false

      return { isSuccess: false, error: state.product.error }
    }
    state.product.isSuccess = true
    state.refetch = true
    state.product.isLoading = false

    return { isSuccess: state.product.isSuccess, response }
  },

  async createModules (modulesBody) {
    state.modules.isSuccess = false
    state.modules.isLoading = true
    state.modules.error = undefined

    const response = await MembersAreaQuery.createModules(modulesBody)

    if (response.error) {
      state.modules.error = response.error
      state.modules.isLoading = false

      return { isSuccess: false, error: state.modules.error }
    }
    state.modules.isSuccess = true
    state.refetch = true
    state.modules.isLoading = false

    return { isSuccess: state.modules.isSuccess, response }
  },

  async updateModules (modulesBody) {
    state.modules.isSuccess = false
    state.modules.isLoading = true
    state.modules.error = undefined

    const response = await MembersAreaQuery.updateModules(modulesBody)

    if (response.error) {
      state.modules.error = response.error
      state.modules.isLoading = false

      return { isSuccess: false, error: state.modules.error }
    }
    state.modules.isSuccess = true
    state.refetch = true
    state.modules.isLoading = false

    return { isSuccess: state.modules.isSuccess, response }
  },

  async getAllModules (idCourse) {
    state.modules.isSuccess = false
    state.modules.isLoading = true
    state.modules.error = undefined

    const response = await MembersAreaQuery.getAllModulesFromCourse(idCourse)

    if (response.error) {
      state.modules.error = response.error
      state.modules.isLoading = false

      return { isSuccess: false, error: state.modules.error }
    }
    state.modules.isSuccess = true
    state.modules.isLoading = false
    state.modules.data = response

    return { isSuccess: state.modules.isSuccess, response }
  },

  async createLessons (lessonsBody) {
    state.lessons.isSuccess = false
    state.lessons.isLoading = true
    state.lessons.error = undefined

    const response = await MembersAreaQuery.createLessons(lessonsBody)

    if (response.error) {
      state.lessons.error = response.error
      state.lessons.isLoading = false

      return { isSuccess: false, error: state.lessons.error }
    }

    state.lessons.isSuccess = true
    state.refetch = true
    state.lessons.isLoading = false

    return { isSuccess: state.lessons.isSuccess, response }
  },

  async editLessons (lessonsBody, idLesson) {
    state.lessons.isSuccess = false
    state.lessons.isLoading = true
    state.lessons.error = undefined

    const response = await MembersAreaQuery.editLessons(lessonsBody, idLesson)

    if (response.error) {
      state.lessons.error = response.error
      state.lessons.isLoading = false

      return { isSuccess: false, error: state.lessons.error }
    }

    state.lessons.isSuccess = true
    state.refetch = true
    state.lessons.isLoading = false

    return { isSuccess: state.lessons.isSuccess, response }
  },

  async getLessonByModuleId (moduleId) {
    state.showLesson.isSuccess = false
    state.showLesson.isLoading = true
    state.showLesson.error = undefined

    const response = await MembersAreaQuery.getLessonByModuleId(moduleId)

    if (response.error) {
      state.showLesson.error = response.error
      state.showLesson.isLoading = false

      return { isSuccess: false, error: state.showLesson.error }
    }

    state.showLesson.isSuccess = true
    state.showLesson.isLoading = false
    state.showLesson.data = response

    return { isSuccess: state.showLesson.isSuccess, response }
  },

  async createUser (createUserPayload) {
    state.user.isSuccess = false
    state.user.isLoading = true
    state.user.error = undefined
    state.refetch = false

    const response = await MembersAreaQuery.createUser(createUserPayload)

    if (response.error) {
      state.user.error = response.error
      state.user.isLoading = false

      return { isSuccess: false, error: state.user.error }
    }

    state.user.isSuccess = true
    state.refetch = true
    state.user.isLoading = false

    return { isSuccess: state.user.isSuccess, response }
  },

  async editMember (idMember, editMemberPayload) {
    state.editMember.isSuccess = false
    state.editMember.isLoading = true
    state.editMember.error = undefined

    const response = await MembersAreaQuery.editMember(idMember, editMemberPayload)

    if (response.error) {
      state.editMember.error = response.error
      state.editMember.isLoading = false

      return { isSuccess: false, error: state.editMember.error }
    }

    state.editMember.isSuccess = true
    state.refetch = true
    state.editMember.isLoading = false

    return { isSuccess: state.editMember.isSuccess, response }
  },

  async getMembers (idMembersArea, filters) {
    state.members.isSuccess = false
    state.members.isLoading = true
    state.members.error = undefined

    const response = await MembersAreaQuery.getMembers(idMembersArea, filters)

    if (response.error) {
      state.members.error = response.error
      state.members.isLoading = false

      return { isSuccess: false, error: state.members.error }
    }

    state.members.isSuccess = true
    state.members.isLoading = false
    state.members.data = response

    return { isSuccess: state.members.isSuccess, response }
  },

  async getMembersHistory (idMembersArea, idMember) {
    state.membersHistory.isSuccess = false
    state.membersHistory.isLoading = true
    state.membersHistory.error = undefined

    const response = await MembersAreaQuery.getMembersHistory(idMembersArea, idMember)

    if (response.error) {
      state.membersHistory.error = response.error
      state.membersHistory.isLoading = false

      return { isSuccess: false, error: state.membersHistory.error }
    }

    state.membersHistory.isSuccess = true
    state.membersHistory.isLoading = false
    state.membersHistory.data = response

    return { isSuccess: state.membersHistory.isSuccess, response }
  },

  async getMembersCourses (membersAreaId, memberId, filters) {
    state.membersCourses.isSuccess = false
    state.membersCourses.isLoading = true
    state.membersCourses.error = undefined

    const response = await MembersAreaQuery.getMembersCourses(membersAreaId, memberId, filters)

    if (response.error) {
      state.membersCourses.error = response.error
      state.membersCourses.isLoading = false

      return { isSuccess: false, error: state.membersCourses.error }
    }

    state.membersCourses.isSuccess = true
    state.membersCourses.isLoading = false
    state.membersCourses.data = response.data
    state.membersCourses.pagination = {
      page: response.page,
      perPage: response.rowsPerPage,
      total: response.total,
      totalPages: response.totalPages,
    }

    return { isSuccess: state.membersCourses.isSuccess, response }
  },

  async subscribeMember (courseId, body) {
    state.subscribeMember.isSuccess = false
    state.subscribeMember.isLoading = true
    state.subscribeMember.error = undefined

    const response = await MembersAreaQuery.subscribeMember(courseId, body)

    if (response.error) {
      state.subscribeMember.error = response.error
      state.subscribeMember.isLoading = false

      return { isSuccess: false, error: state.subscribeMember.error }
    }

    state.subscribeMember.isSuccess = true
    state.refetch = true
    state.subscribeMember.isLoading = false

    return { isSuccess: state.subscribeMember.isSuccess, response }
  },

  async getModulesWithLessons (modules) {
    state.modulesWithLessons.isSuccess = false
    state.modulesWithLessons.isLoading = true
    state.modulesWithLessons.error = undefined

    const lessonsResponses = await Promise.all(
      modules.map(async (module) => {
        const response = await MembersAreaQuery.getLessonByModuleId(module.id)

        if (response.error) {
          return null
        }

        const classesWithAttachments = await Promise.all(
          response.map(async (lesson) => {
            const attachments = await MembersAreaQuery.getLessonAttachments(lesson.id)

            return {
              ...lesson,
              attachments,
            }
          })
        )

        return {
          id: module.id,
          title: module.name,
          classes: classesWithAttachments || [],
        }
      })
    )

    const validResponses = lessonsResponses.filter(lesson => lesson !== null)

    if (lessonsResponses.some(lesson => lesson === null)) {
      state.modulesWithLessons.isSuccess = false
      state.modulesWithLessons.isLoading = false
      return { isSuccess: false, error: state.modulesWithLessons.error }
    }

    state.modulesWithLessons.isSuccess = true
    state.modulesWithLessons.isLoading = false
    state.modulesWithLessons.data = validResponses

    return { isSuccess: true, response: validResponses }
  },

  async createModulesWithLessons (courseId, modulesWatch, isUpdatable) {
    state.createModulesWithLessons.isSuccess = false
    state.createModulesWithLessons.isLoading = true
    state.createModulesWithLessons.error = undefined

    const modulesBody = modulesWatch.map((module, index) => ({
      id: isUpdatable ? module.id : undefined,
      name: module.title,
      position: index + 1,
      releaseAt: new Date().toISOString(),
      courseId,
    }))

    const modulesResponse = isUpdatable
      ? await MembersAreaQuery.updateModules(modulesBody)
      : await MembersAreaQuery.createModules(modulesBody)

    if (modulesResponse.error) {
      state.createModulesWithLessons.isLoading = false
      state.createModulesWithLessons.error = true
      return { isSuccess: false, error: modulesResponse.error }
    }

    const lessonsRequests = modulesResponse.flatMap((module, moduleIndex) => {
      const currentModule = modulesWatch[moduleIndex]

      if (!module.id || !currentModule.classes?.length) return []

      return currentModule.classes.map((lesson) => {
        const lessonPayload = {
          title: lesson.title,
          description: lesson.description,
          videoUrl: lesson.videoUrl,
          isFree: lesson.isFree,
          isAvailable: lesson.isAvailable,
          availableAfter: parseInt(lesson.availableAfter, 10),
          moduleId: module.id,
          videoOrigin: lesson.videoOrigin,
          position: lesson.position,
          thumbnailUrl: lesson.thumbnailUrl,
          isCommentAllowed: lesson.isCommentAllowed,
        }

        return lesson.id
          ? MembersAreaQuery.editLessons(lessonPayload, lesson.id)
          : MembersAreaQuery.createLessons(lessonPayload)
      })
    })

    const lessonsResponses = await Promise.all(lessonsRequests)

    const lessonIdMap = lessonsResponses.reduce((map, lessonResponse, index) => {
      if (!lessonResponse.error) {
        map[index] = lessonResponse.id
      }
      return map
    }, {})

    const hasErrors = lessonsResponses.some(response => response.error)

    if (hasErrors) {
      state.createModulesWithLessons.isLoading = false
      state.createModulesWithLessons.error = true
      return { isSuccess: false, error: state.createModulesWithLessons.error }
    }

    const attachmentsRequests = modulesWatch.flatMap((_, moduleIndex) => {
      const currentModule = modulesWatch[moduleIndex]

      if (!currentModule.classes || currentModule.classes.length === 0) return []

      return currentModule.classes.flatMap(async (lesson, lessonIndex) => {
        const lessonId = lessonIdMap[lessonIndex]

        if (!lesson.attachments || !Array.isArray(lesson.attachments)) return []

        return Promise.all(lesson.attachments.map(async (attachment) => {
          const { response, isSuccess } = await membersAreaActions.generateFileUrls(
            attachment.name,
            attachment.type
          )

          if (isSuccess) {
            const attachmentsPayload = {
              lessonId,
              name: attachment.name,
              url: response.finalUrl,
              filetype: attachment.type,
              size: attachment.size,
            }

            return MembersAreaQuery.createLessonAttachments(attachmentsPayload)
          }
        }))
      })
    })

    await Promise.all(attachmentsRequests)

    state.createModulesWithLessons.isLoading = false
    state.createModulesWithLessons.isSuccess = true
    return { isSuccess: true, response: lessonsResponses }
  },

  async editProducts (body) {
    state.editProducts.isSuccess = false
    state.editProducts.isLoading = true
    state.editProducts.error = undefined

    const response = await MembersAreaQuery.editProducts(body)

    if (response.error) {
      state.editProducts.error = true
      state.editProducts.isLoading = false

      return { isSuccess: false, error: state.editProducts.error }
    }

    state.editProducts.isSuccess = true
    state.refetch = true
    state.editProducts.isLoading = false

    return { isSuccess: state.editProducts.isSuccess, response }
  },

  // async updateLogoMembersAreaImage (id, { type, mimetype }) {
  //   state.updateLogoMembersAreaImage.error = false
  //   state.refetch = false

  //   state.updateLogoMembersAreaImage.loading = true

  //   const signedUrlData = await ProductsQuery.getOfferUploads(id, {
  //     type,
  //     mimetype: mimetype.type,
  //   })

  //   state.updateLogoMembersAreaImage.data = signedUrlData.url

  //   await fetch(signedUrlData.signedUrl, {
  //     method: 'PUT',
  //     body: mimetype,
  //   })

  //   const response = await ProductsQuery.updateOfferCheckoutImages(id, {
  //     imageType: type,
  //     size: mimetype.size,
  //     title: mimetype.name,
  //     type: mimetype.type,
  //   })

  //   if (response.error) {
  //     state.updateLogoMembersAreaImage.error = response.error
  //     state.updateLogoMembersAreaImage.loading = false

  //     return { isSuccess: false, error: state.updateLogoMembersAreaImage.error }
  //   }
  //   state.updateLogoMembersAreaImage.success = true
  //   state.refetch = true
  //   state.updateLogoMembersAreaImage.loading = false
  //   state.updateLogoMembersAreaImage.progress = 0
  //   state.updateLogoMembersAreaImage.data = response

  //   return { isSuccess: state.updateLogoMembersAreaImage.success, response }
  // },
}

export { state as membersAreaStore }
