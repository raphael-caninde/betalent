import { z } from 'zod'

const MAX_FILE_SIZE = 300 * 1024
const ACCEPTED_IMAGE_TYPES = ['image/jpg', 'image/png', 'image/svg']
const MAX_DIMENSIONS_MEMBER_AREA_LOGO = { width: 100, height: 100 }

const MAX_DIMENSIONS_THEME_LOGO = { width: 332, height: 424 }

const MAX_DIMENSIONS_THEME_BACKGROUND = { width: 332, height: 424 }

const videoSchema = z
  .any()
  .optional()

const logoImageSchema = z
  .any()
  .optional()

const capaImageSchema = z
  .any()
  .optional()

const CourseInformationSchema = z.object({
  id: z.string(),
  name: z
    .string()
    .min(1,)
    .max(50,),
  description: z
    .string()
    .max(4000,),
})

const CourseAccessSchema = z.object({
  products: z.array(
    z.object({
      id: z.string(),
      value: z.string(),
    })
  ).min(1),
  releaseAt: z.preprocess((value) => {
    return value === '' ? null : value
  }, z.date().nullable().refine(value => value !== null && !isNaN(value.getTime()))),
})

const CourseImageSchema = z.object({
  logo: logoImageSchema,
  logoUrl: z.string(),
  capa: capaImageSchema,
  bannerUrl: z.string(),
})

const CourseTrailerSchema = z.object({
  trailer: videoSchema,
  trailerUrl: z.string(),
})

const memberAreaLogoSchema = z
  .any()
  .refine(files => files?.length >= 1)
  .refine(files => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type))
  .refine(files => files?.[0]?.size <= MAX_FILE_SIZE)
  .refine(
    file =>
      new Promise((resolve) => {
        if (!(file[0] instanceof Blob)) {
          resolve(false)
          return
        }

        const reader = new FileReader()
        reader.onload = (e) => {
          const img = new Image()
          img.onload = () => {
            const meetsDimensions =
              img.width <= MAX_DIMENSIONS_MEMBER_AREA_LOGO.width &&
              img.height <= MAX_DIMENSIONS_MEMBER_AREA_LOGO.height
            resolve(meetsDimensions)
          }
          img.onerror = () => resolve(false)
          img.src = e.target?.result
        }
        reader.onerror = () => resolve(false)
        reader.readAsDataURL(file[0])
      }),

  )
  .optional()

const memberArealogoThemeSchema = z
  .any()
  .refine(files => files?.length >= 1)
  .refine(files => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type))
  .refine(files => files?.[0]?.size <= MAX_FILE_SIZE)
  .refine(
    file =>
      new Promise((resolve) => {
        if (!(file[0] instanceof Blob)) {
          resolve(false)
          return
        }

        const reader = new FileReader()
        reader.onload = (e) => {
          const img = new Image()
          img.onload = () => {
            const meetsDimensions =
              img.width <= MAX_DIMENSIONS_THEME_LOGO.width &&
              img.height <= MAX_DIMENSIONS_THEME_LOGO.height
            resolve(meetsDimensions)
          }
          img.onerror = () => resolve(false)
          img.src = e.target?.result
        }
        reader.onerror = () => resolve(false)
        reader.readAsDataURL(file[0])
      }),
  )
  .optional()

const memberAreaBackgroundThemeSchema = z
  .any()
  .refine(files => files?.length >= 1)
  .refine(files => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type))
  .refine(files => files?.[0]?.size <= MAX_FILE_SIZE)
  .refine(
    file =>
      new Promise((resolve) => {
        if (!(file[0] instanceof Blob)) {
          resolve(false)
          return
        }

        const reader = new FileReader()
        reader.onload = (e) => {
          const img = new Image()
          img.onload = () => {
            const meetsDimensions =
              img.width <= MAX_DIMENSIONS_THEME_BACKGROUND.width &&
              img.height <= MAX_DIMENSIONS_THEME_BACKGROUND.height
            resolve(meetsDimensions)
          }
          img.onerror = () => resolve(false)
          img.src = e.target?.result
        }
        reader.onerror = () => resolve(false)
        reader.readAsDataURL(file[0])
      }),
  )
  .optional()

export const CourseConfigurationInformationSchema = z.object({
  name: z
    .string()
    .max(255),
  logo: memberAreaLogoSchema,
  urlLogo: z.string()
})

export const CourseConfigurationUrlSchema = z.object({
  domain: z
    .string()
    .max(255),
  url: z
    .string()
    .max(255),
})

export const CourseThemechema = z.object({
  theme: z
    .string(),
  logo: memberArealogoThemeSchema,
  logoUrl: z.string(),
  background: memberAreaBackgroundThemeSchema,
  backgroundUrl: z.string()
})

const CourseSchema = z.discriminatedUnion('step', [
  z.object({
    step: z.literal(0),
    courseInformation: CourseInformationSchema,
  }),
  z.object({
    step: z.literal(1),
    courseAccess: CourseAccessSchema,
  }),
  z.object({
    step: z.literal(2),
    courseImage: CourseImageSchema,
  }),
  z.object({
    step: z.literal(3),
    courseTrailer: CourseTrailerSchema,
  }),
])

export default CourseSchema
