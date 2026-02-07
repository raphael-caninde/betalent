const { baseTheme, colors, plugins } = require('@clickmax/ui-preset')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}', './demo/**/*.{ts,tsx}'],
  theme: {
    extend: {
      ...baseTheme,
      colors: colors.light,
    },
  },
  plugins: [...plugins.all()],
}
