/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#09090B',
          900: '#111113',
          850: '#11151c',
          800: '#171c26',
          700: '#222938',
          600: '#2f394d',
        },
        gold: {
          400: '#D4AF37',
          500: '#F59E0B',
          600: '#D4AF37',
          700: '#F59E0B',
        },
        accent: {
          cyan: '#06b6d4',
          teal: '#14b8a6',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

