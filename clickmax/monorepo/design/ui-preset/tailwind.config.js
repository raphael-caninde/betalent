const { baseTheme, colors, plugins } = require('./lib')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./lib/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      ...baseTheme,
      colors: colors.light,
    },
  },
  plugins: [plugins.all()],
}
