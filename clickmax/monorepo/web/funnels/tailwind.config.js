import { baseTheme, colors, plugins } from '@clickmax/ui-preset'
import tailwindCssAnimate from 'tailwindcss-animate'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}', './node_modules/@clickmax/ui/dist/**/*.js'],
  theme: {
    extend: {
      ...baseTheme,
      colors: {
        ...colors.light,
        'neutral-base': '#989EA4',
        'neutral-alpha': '#0000000a',
        'neutral-ultra-dark': '#1F2123',
        'neutral-dark': '#697077',
        'neutral-ultra-light': '#FAFAFA',
        soft: '#DEE0E2',
        'primary-v2': '#D4FF00',
        'secondary-dark': '#78BB00',
      },
      backgroundColor: {
        ...baseTheme.backgroundColor,
        'container-background': '#EFEFEF',
      },
      textColor: {
        ...baseTheme.textColor,
        'primary-link': '#03A0F0',
      },
      backgroundImage: {
        ...baseTheme.backgroundImage,
        'template-card':
          'radial-gradient(100% 100% at 100% 100%, rgba(212, 255, 0, 0.12) 0%, rgba(212, 255, 0, 0.00) 100%)',
        'soft-gradient': 'linear-gradient(180deg, #FAFAFA 0%, #FFF 100%)',
      },
      fontFamily: {
        ...baseTheme.fontFamily,
        inter: ['Inter', 'sans-serif'],
        'plus-jakarta-sans': ['Plus Jakarta Sans', 'sans-serif'],
      },
      fontSize: {
        ...baseTheme.fontSize,
        '2xs': '10px',
      },
      boxShadow: {
        ...baseTheme.boxShadow,
        switch: '0px 1px 1px 0px rgba(0, 0, 0, 0.04), 0px 0px 0px 1px rgba(0, 0, 0, 0.02)',
        button: '0px 1px 2px 0px rgba(0, 0, 0, 0.16), 0px 0px 0px 1px rgba(0, 0, 0, 0.72)',
        'template-card': '0px 0px 0px 4px rgba(0, 0, 0, 0.04), 0px 1px 4px 0px rgba(0, 0, 0, 0.16)',
        'template-span-filter':
          '0px 1px 1px 0px rgba(0, 0, 0, 0.04), 0px 0px 0px 1px rgba(0, 0, 0, 0.02)',
        dropdown:
          '1px 3px 0px 0px rgba(255, 255, 255, 0.25) inset, 0px 12px 24px 0px rgba(28, 32, 36, 0.08), 0px 1px 3px 0px rgba(28, 32, 36, 0.07)',
        product:
          ' 0px 4px 8px -1px rgba(60, 68, 77, 0.04), 0px 2px 3px 0px rgba(60, 68, 77, 0.04), 0px 0.75px 0.75px 0px rgba(60, 68, 77, 0.04), 0px 0px 0px 1.5px rgba(60, 68, 77, 0.04);',
        node: '0px 2px 0px 0px rgba(255, 255, 255, 0.02) inset, 0px 2px 3px 0px rgba(0, 0, 0, 0.02), 0px 4px 8px -2px  rgba(0, 0, 0, 0.04), 0px 1px 1px 0px rgba(0, 0, 0, 0.02), 0px 0px 0px 2px  rgba(0, 0, 0, 0.04);',
        'tab-item': '8px 4px 12px 0px rgba(0, 0, 0, 0.08)',
        'traffic-card': '0px 0px 0px 2px #00000004, 0px 1px 4px 0px #00000004',
        nodeNew: [
          '0px 0px 2px 0px rgba(0,0,0,0.04)',
          '0px 1px 0px 0px rgba(0,0,0,0.02)',
          '0px 8px -2px 0px rgba(0,0,0,0.04)',
          '0px 2px 3px 0px rgba(0,0,0,0.02)',
          '0px 2px 0px 0px rgba(255,255,255,0.02)',
        ].join(','),
        nodeButton: [
          '0px 1px 2px 0px rgba(0, 0, 0, 0.16), 0px 0px 0px 4px rgba(102, 245, 255, 0.24)',
        ].join(','),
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
        ...baseTheme.animation,
      },
    },
  },
  plugins: [tailwindCssAnimate, ...plugins.all()],
}
