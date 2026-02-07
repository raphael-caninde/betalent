const defaultTheme = require('tailwindcss/defaultTheme')
const plugin = require('tailwindcss/plugin')

/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',

    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.{vue,js,jsx}',
    ],

    theme: {
        extend: {
            animation: {
                'fade-in': 'fadeIn 1s ease-out',
                'blob': 'blob 7s infinite',
                'animation-delay-2000': 'blob 7s infinite 2s',
                'animation-delay-4000': 'blob 7s infinite 4s',
            },
            keyframes: {
                blob: {
                    '0%': {
                        transform: 'translate(0px, 0px) scale(1)',
                    },
                    '33%': {
                        transform: 'translate(30px, -50px) scale(1.1)',
                    },
                    '66%': {
                        transform: 'translate(-20px, 20px) scale(0.9)',
                    },
                    '100%': {
                        transform: 'translate(0px, 0px) scale(1)',
                    },
                },
              },
            fontFamily: {
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
            },
            fontSize: {
                '2xs': '0.625rem',
                '3xs': '0.5rem',
                '4xs': '0.375rem',
                'ultra-small': '0.3rem'
            },
            colors: {
                dark: {
                    'eval-0': '#151823',
                    'eval-1': '#222738',
                    'eval-2': '#2A2F42',
                    'eval-3': '#2C3142',
                },
                aura_blue: {
                    'light': '#9090DF',
                    'main': '#5D5DD6',
                    'dark': '#3F3F9E',
                    'dark_hover': '#7676DC',
                },
                aura_background: {
                    'main': '#F3F4F6',
                },
            },
        },
    },

    plugins: [
        require('@tailwindcss/forms'),
    ],

}
