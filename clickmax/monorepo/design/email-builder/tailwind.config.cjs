/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/lib/**/*.{ts,tsx}',
    './src/demo/**/*.{ts,tsx}',
    './src/stories/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      boxShadow: {
        'custom-shadow': '5px 4px 14px 0px rgba(0, 0, 0, 0.15)',
        'box-shadow': '0px 0px 16px 0px #00000014',
      },
    },
  },
  plugins: [],
}
