import { baseTheme, colors } from '@clickmax/ui-preset'
import tailwindCssAnimate from 'tailwindcss-animate'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      ...baseTheme,
      colors: {
        ...colors.light,
        background: '#F8F9FA',
      },
      boxShadow: {
        background: '0px 25px 50px -12px rgba(0, 0, 0, 0.25)',
      },
      animation: {
        ...baseTheme.animation,
        'reverse-spin': 'reverse-spin 1s linear infinite',
        'slide-in-from-top': 'slide-in-from-top 0.5s ease-out forwards',
      },
      keyframes: {
        ...baseTheme.keyframes,
        'reverse-spin': {
          from: {
            transform: 'rotate(360deg)',
          },
          to: {
            transform: 'rotate(0deg)',
          },
        },
        'slide-in-from-top': {
          '0%': {
            opacity: '0',
            transform: 'translateY(-40px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
      },
    },
  },
  plugins: [tailwindCssAnimate],
}
