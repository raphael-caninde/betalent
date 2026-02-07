import { merge } from 'lodash'
const plugin = require('tailwindcss/plugin')
const { baseTheme, colors, plugins } = require('@clickmax/ui-preset')

const customColors = {
  main: {
    500: '#1E6AFF',
    400: '#4B88FF',
    300: '#78A6FF',
    200: '#A5C4FF',
    100: '#D2E1FF',
  },
  neutral: {
    600: '#687587',
    500: '#C0C0C0',
    400: '#E1E2E5',
    300: '#EAEAEA',
    200: '#F5F5F6',
    100: '#F3F3F3',
  },
  text: {
    darker: '#374151',
    lighter: '#828A99',
    'off-white': '#EDF1FA',
  },
  primary: {
    minus: '#ADAAFF',
    light: '#857AFF',
    medium: '#5F44FF',
    max: '#3F11F5',
    ultra: '#1D0092',
  },
  secondary: {
    minus: '#978EEB',
    light: '#8673E1',
    medium: '#7758D3',
    max: '#6345B5',
  },
  subtitle: '#7A8696',
  heading: '#363940',
  lime: {
    300: '#B3FF53',
  },
  details: {
    hover: '#F5F7F9',
    hover2: '#F0F2F8',
    line2: '#E8EBF1',
    line: '#D7DDE6',
    outline: '#B7C2D2',
    ring: '#E6E6FF',
    focus: '#E4ECFF',
  },
  success: {
    minus: '#E7F7E1',
    light: '#CEEEC4',
    medium: '#A7E095',
    max: '#78C95F',
    ultra: '#84CF25',
  },
  alert: {
    minus: '#FEF8C3',
    light: '#FFF089',
    medium: '#FEDF46',
    max: '#FCCB13',
  },
  error: {
    min: '#FFE0DF',
    light: '#FFA09D',
    medium: '#FF6964',
    max: '#FF4842',
  },
}

const customAnimation = {
  slideDown: 'slideDown 500ms cubic-bezier(0.87, 0, 0.13, 1)',
  slideUp: 'slideUp 500ms cubic-bezier(0.87, 0, 0.13, 1)',
  'fade-in': 'fade-in 1s',
  'scroll-infinite': 'scroll 15s linear infinite',
}

const customKeyFrames = {
  slideDown: {
    from: { height: '0' },
    to: { height: 'var(--radix-accordion-content-height)' },
  },
  slideUp: {
    from: { height: 'var(--radix-accordion-content-height)' },
    to: { height: '0' },
  },
  'fade-in': {
    '0%': { opacity: '0' },
    '100%': { opacity: '1' },
  },
  scroll: {
    '0%': { transform: 'translateX(0)' },
    '100%': { transform: 'translateX(-100%)' },
  },
}

const customBoxShadow = {
  'flow-header': '0px 0px 24px rgba(0, 0, 0, 0.04)',
  'flow-node': '0px 0px 25px 0px rgba(55, 65, 81, 0.06)',
  'project-logo': '0px 0px 4px 4px rgba(144, 144, 144, 0.1)',
  card: '0px 25px 50px -12px rgba(0, 0, 0, 0.25);',
  'custom-shadow': '5px 4px 14px 0px rgba(0, 0, 0, 0.15)',
  'image-shadow': '0px 4px 24px 0px rgba(0, 0, 0, 0.25)',
  plans: '0px 25px 50px -12px #00000040',
  'box-shadow': '0px 0px 16px 0px #00000014',
  'dropdown-shadow': '4px 0px 20px 0px rgba(0, 0, 0, 0.10)',
  'preview-course-shadow': '0px 6px 17px rgba(243, 243, 243, 0.4239), 0px 2.0435px 5px rgba(24, 24, 43, 0.0591), 0px 2.0652px 18.087px rgba(0, 0, 0, 0.0591)',
  'preview-trailer-shadow': '0px 5px 15px rgba(243, 243, 243, 0.4457), 0px 1.1739px 6px rgba(24, 24, 43, 0.0265), 0px 2.0109px 16.3478px rgba(0, 0, 0, 0.0265)',
}

const extendedColors = merge(colors.light, customColors)

const extendedAnimation = merge(baseTheme.animation, customAnimation)

const extendedKeyFrames = merge(baseTheme.keyframes, customKeyFrames)

const extendedBoxShadow = merge(baseTheme.boxShadow, customBoxShadow)

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx}',
    './node_modules/@clickmax/ui/dist/**/*.js',
  ],
  theme: {
    extend: {
      ...baseTheme,
      colors: extendedColors,
      maxWidth: {
        'page-sm': 'calc(100% - 170px)',
        'page-footer': 'calc(100% - 172px)',
        page: '1272px',
        'container-offset': "calc(theme('maxWidth.page') - 120px)",
      },
      maxHeight: {
        'off-footer': 'calc(100% - 44px)',
      },
      margin: {
        'page-footer': '72px',
      },
      boxShadow: extendedBoxShadow,
      backgroundImage: {
        'image-layer':
          'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, #000000 100%)',
        'card-title':
          'linear-gradient(273.28deg, #1D0092 24.5%, #3F11F5 177.51%)',
        engagement:
          'linear-gradient(90deg, #0075FF 0%, #FFE500 49.99%, #FF7400 74.69%, #F00 100%)',
        'select-page-gradient': 'linear-gradient(180deg, rgba(255, 255, 255, 0.48) 10%, #FFF 30%)',
        'card-project': "url('/images/project/bg-card.png')",
        'card-project-marketplace': "url('/images/project/bg-card-marketplace.png')",
        'funnel-builder-training-modal': "url('/images/welcome/bg-funnel-modal.png')",
      },
      background: {
        engagement:
          'linear-gradient(90deg, #0075FF 0%, #FFE500 49.99%, #FF7400 74.69%, #F00 100%)'
      },
      animation: extendedAnimation,
      keyframes: extendedKeyFrames,
      screens: {
        xls: '1328px',
        xxl: '1920px',
      },
      lineHeight: {
        base: '120%',
      },
    },
  },
  plugins: [
    ...plugins.all(),
    plugin(function ({ addComponents, theme }) {
      const buttons = {
        '.btn': {
          '@apply transition-colors ease-linear duration-300 px-3 py-[9px] font-bold rounded-[32px] disabled:bg-details-outline disabled:pointer-events-none':
            {},
        },

        '.btn-primary': {
          '@apply bg-primary-800 text-white stroke-white text-base': {},
        },

        '.btn-outlined': {
          '@apply border border-details-outline bg-transparent text-heading stroke-primary-max text-sm':
            {},
        },

        '.btn-outlined-primary': {
          '@apply btn-outlined text-primary-max': {},
        },

        '.btn-ghost': {
          '@apply text-primary-max text-sm': {},
        },

        '.btn-icons': {
          '@apply flex gap-2 items-center': {},
        },

        '.btn-red': {
          '@apply bg-error-max text-white stroke-white text-base': {},
        },

        '.btn-plan': {
          '@apply ease-linear px-3 disabled:bg-details-outline disabled:pointer-events-none w-full max-w-full flex items-center justify-center py-[17px] bg-[#1D0092] rounded-full text-white font-bold text-sm mt-[30px] mb-[48px] leading-none': {}
        },

        '.btn-plan-outlined': {
          '@apply ease-linear px-3 disabled:bg-details-outline disabled:pointer-events-none w-full max-w-full flex items-center justify-center py-[17px] rounded-full font-bold mt-[30px] mb-[48px] leading-none border border-details-outline bg-transparent text-heading stroke-primary-max text-sm hover:bg-[#1D0092] hover:text-white active:bg-[#3510CA] transition-colors duration-300': {}
        },

        '.btn-gray': {
          '@apply bg-[#E4ECFF] text-primary-800 stroke-white text-base': {}
        },

        '.btn-gray-disable': {
          '@apply bg-gray-100 text-gray-400 stroke-white text-base': {}
        },
      }

      addComponents(buttons)
    }),
    require('tailwindcss-animate'),
  ],
}
