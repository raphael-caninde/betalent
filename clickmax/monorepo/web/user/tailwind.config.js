import { baseTheme, colors, plugins } from '@clickmax/ui-preset'
import tailwindCssAnimate from 'tailwindcss-animate'

/** @type {import('tailwindcss').Config} */

const baseThemeV2 = {
  ...baseTheme,
  fontFamily: {
    ...baseTheme.fontFamily,
    inter: ['Inter', 'sans-serif'],
    'plus-jakarta-sans': ['Plus Jakarta Sans', 'sans-serif'],
  },
  boxShadow: {
    ...baseTheme.boxShadow,
    base: '0px 2px 0px 0px #FFF inset',
    'button-fancy': '0px 0px 0px 1px #1C2024',
    'header-team-shadow':
      '0px 4px 8px -2px rgba(60, 68, 77, 0.03), 0px 2px 3px 0px rgba(60, 68, 77, 0.03), 0px 0.75px 0.75px 0px rgba(60, 68, 77, 0.04)',
    medium:
      '1px 3px 0px 0px rgba(255, 255, 255, 0.25) inset, 0px 12px 24px 0px rgba(28, 32, 36, 0.08), 0px 1px 3px 0px rgba(28, 32, 36, 0.07)',
    'fancy-neutral': '0px 0px 0px 1px #1C2024',
    card: '0px 2px 0px 0px rgba(255, 255, 255, 0.00) inset, 0px 2px 3px 0px rgba(60, 68, 77, 0.04), 0px 4px 8px -2px rgba(60, 68, 77, 0.06), 0px 1px 1px 0px rgba(60, 68, 77, 0.06), 0px 0px 0px 1.5px rgba(60, 68, 77, 0.05)',
    'card-lead-list':
      '0px 2px 0px 0px rgba(255, 255, 255, 0.02) inset, 0px 2px 3px 0px rgba(0, 0, 0, 0.02), 0px 4px 8px -2px rgba(0, 0, 0, 0.04), 0px 1px 1px 0px rgba(0, 0, 0, 0.02), 0px 0px 0px 2px rgba(0, 0, 0, 0.04)',
    'card-disabled':
      '0px 2px 0px 0px rgba(255, 255, 255, 0.80) inset, 0px 1px 1px 0px rgba(60, 68, 77, 0.06), 0px 0px 0px 1.5px rgba(60, 68, 77, 0.05)',
    'table-row':
      '0px 4px 8px -1px rgba(60, 68, 77, 0.04), 0px 2px 3px 0px rgba(60, 68, 77, 0.04), 0px 0.75px 0.75px 0px rgba(60, 68, 77, 0.04), 0px 0px 0px 1.5px rgba(60, 68, 77, 0.04), 0px 1.2px 0px 0px #FFF inset, 0px 1px 2px -2px rgba(28, 32, 36, 0.03)',
    'table-header': '0px 1.2px 0px 0px #FFF inset, 0px 1px 2px -2px rgba(28, 32, 36, 0.03)',
    'filter-select':
      '0px 4px 8px -2px rgba(60, 68, 77, 0.04), 0px 2px 3px 0px rgba(60, 68, 77, 0.04), 0px 1px 1px 0px rgba(60, 68, 77, 0.05), 0px 0px 0px 1.5px rgba(60, 68, 77, 0.05)',
    avatar: '1px 2px 0px 0px rgba(255, 255, 255, 0.50) inset',
    'lead-container': '0px -3px 0px 0px #FFF inset',
    'button-black': '0px 1px 2px 0px rgba(0, 0, 0, 0.16), 0px 0px 0px 1px rgba(0, 0, 0, 0.72)',
    'button-shadow': ' 0px 1px 1px 0px rgba(0, 0, 0, 0.04), 0px 0px 0px 1px rgba(0, 0, 0, 0.02)',
    'template-card': '0px 1px 4px 0px rgba(0,0,0,0.16), 0px 0px 0px 4px rgba(0,0,0,0.04)',
    'template-furion': '0px 0px 0px 3.5px rgba(0,0,0,0.05)',
  },
}

export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
    './node_modules/@clickmax/ui/dist/**/*.js',
  ],
  theme: {
    extend: {
      ...baseThemeV2,
      colors: {
        ...colors.light,
        'white-20': 'rgba(251, 251, 252, 0.99)',
        'white-30': 'rgba(255, 255, 255, 0.30)',
        'primary-max': '#4012f2',
        harder: '#565C61',
        'neutral-900': '#1F2123',
        'neutral-dark': '#697077',
        'neutral-ultra-dark': '#1F2123',
      },
      backdropBlur: {
        base: 'blur(10px)',
        ...baseTheme.backdropBlur,
      },
      backdropFilter: {
        16: 'blur(16px)',
      },
      backgroundImage: {
        'custom-gradient':
          'radial-gradient(circle, rgba(234,239,238,1) 0%, rgba(235,238,229,1) 50%, rgba(235,239,236,1) 100%)',
        'sidebar-button-gradient':
          'linear-gradient(0deg, rgba(255, 255, 255, 0.00) 0%, rgba(255, 255, 255, 0.10) 100%)',
        'funnels-row':
          'radial-gradient(67.98% 181.67% at 51.89% 204.48%, rgba(254,255,228,0.24) 0%, rgba(212,255,0,0.00) 100%), #EFF1F2',
        'funnels-furion':
          'linear-gradient(0deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.16) 100%), #F4F5F5',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        hide: {
          from: { opacity: 1 },
          to: { opacity: 0 },
        },
        slideIn: {
          from: {
            transform: 'translateX(calc(100% + var(--viewport-padding)))',
          },
          to: { transform: 'translateX(0)' },
        },
        swipeOut: {
          from: { transform: 'translateX(var(--radix-toast-swipe-end-x))' },
          to: { transform: 'translateX(calc(100% + var(--viewport-padding)))' },
        },
        slideDownAndFade: {
          from: { opacity: 0, transform: 'translateY(-2px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        slideLeftAndFade: {
          from: { opacity: 0, transform: 'translateX(2px)' },
          to: { opacity: 1, transform: 'translateX(0)' },
        },
        slideUpAndFade: {
          from: { opacity: 0, transform: 'translateY(2px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        slideRightAndFade: {
          from: { opacity: 0, transform: 'translateX(-2px)' },
          to: { opacity: 1, transform: 'translateX(0)' },
        },
        slideDown: {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        slideUp: {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        ...baseTheme.keyframes,
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        hide: 'hide 100ms ease-in',
        slideIn: 'slideIn 150ms cubic-bezier(0.16, 1, 0.3, 1)',
        swipeOut: 'swipeOut 100ms ease-out',
        slideDownAndFade: 'slideDownAndFade 400ms cubic-bezier(0.16, 1, 0.3, 1)',
        slideLeftAndFade: 'slideLeftAndFade 400ms cubic-bezier(0.16, 1, 0.3, 1)',
        slideUpAndFade: 'slideUpAndFade 400ms cubic-bezier(0.16, 1, 0.3, 1)',
        slideRightAndFade: 'slideRightAndFade 400ms cubic-bezier(0.16, 1, 0.3, 1)',
        slideDown: 'slideDown 500ms cubic-bezier(0.87, 0, 0.13, 1)',
        slideUp: 'slideUp 500ms cubic-bezier(0.87, 0, 0.13, 1)',
        'fade-in': 'fade-in 1s',
        'scroll-infinite': 'scroll 15s linear infinite',
        ...baseTheme.animation,
      },
      screens: baseTheme.screens,
    },
  },
  plugins: [tailwindCssAnimate, ...plugins.all()],
}
