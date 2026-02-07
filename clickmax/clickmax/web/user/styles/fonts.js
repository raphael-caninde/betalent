/* eslint-disable camelcase */
import { Be_Vietnam_Pro, Manrope, Roboto_Flex } from 'next/font/google'

const roboto = Roboto_Flex({ weight: ['400', '500', '600', '700'], subsets: ['latin'] })

const manrope = Manrope({ weight: ['400', '500', '600', '700'], subsets: ['latin'] })

const beVietnamPro = Be_Vietnam_Pro({ weight: ['500'], subsets: ['latin'] })

export { manrope, roboto, beVietnamPro }
