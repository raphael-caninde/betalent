import primeUi from 'tailwindcss-primeui'

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[class*="app-dark"]'],
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        sm: '576px',
        md: '768px',
        lg: '992px',
        '2lg': '1080px',
        xl: '1200px',
        '2xl': '1480px',
        '3xl': '1920px'
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif']
      },
      fontSize: {
        h1: '32px'
      },
      colors: {
        neutral: {
          50: '#FFFFFF',
          100: '#EFF2F9',
          200: '#E8E8ED',
          300: '#d8d8d8',
          400: '#BEC0CC',
          500: '#7D808A',
          600: '#64666d',
          700: '#434347',
          800: '#2F3033',
          900: '#252627',
          950: '#0C0C0C'
        },
        danger: {
          50: '#FFD9D9',
          100: '#FFB8B8',
          200: '#FF8787',
          300: '#C74242',
          400: '#E73535',
          500: '#FF0000',
          600: '#e00000',
          700: '#bd0000',
          800: '##9c0303',
          900: '#800909',
          950: '#460000'
        },
        warning: {
          50: '#FFFCE7',
          100: '#FFF8C1',
          200: '#FFED86',
          300: '#FFDA41',
          400: '#ffc40d',
          500: '#F7AE00',
          600: '#D18100',
          700: '#A65A02',
          800: '#89460A',
          900: '#743A0F',
          950: '#441D04'
        },
        success: {
          50: '#f3faf3',
          100: '#e4f4e6',
          200: '#cae8ce',
          300: '#a0d5a6',
          400: '#6fb978',
          500: '#4EA259',
          600: '#3A7F43',
          700: '#306537',
          800: '#2a5130',
          900: '#244329',
          950: '#0f2413'
        },
        orange: {
          50: '#fef5ee',
          100: '#fde8d7',
          200: '#facdae',
          300: '#EA902F',
          400: '#ed7c2f',
          500: '#ee632e',
          600: '#de4218',
          700: '#b82f16',
          800: '#932819',
          900: '#762318',
          950: '#400f0a'
        }
      },
      backgroundImage: {
        'refrigerator-glass':
          'linear-gradient(90deg, #9ABFD3 0%, #6D8A9E 21%, #7997AC 46%, #7C9CB1 62%, #6E8DA2 80%, #B0D3DA 100%)',
        'refrigerator-cabinet':
          'linear-gradient(90deg, #787E8E 0%, #6F767A 23%, #6F7577 46%, #8E8F8F 73%, #8C8C8C 99.99%)',
        'rack-background':
          'linear-gradient(0deg, #000000 -81.54%, #0D0D0D -77.14%, #4C4C4C -59.53%, #838383 -41.92%, #AFAFAF -24.31%, #D2D2D2 -8.9%, #EAEAEA 6.51%, #F9F9F9 21.92%, #FFFFFF 32.93%, #FDFDFD 72.55%, #F6F6F6 85.76%, #EAEAEA 96.76%, #D9D9D9 105.57%, #C3C3C3 112.17%, #A8A8A8 118.78%, #878787 123.18%, #626262 129.78%, #373737 134.19%, #000000 138.59%)'
      }
    }
  },
  plugins: [primeUi]
}
