/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f1f5',
          100: '#d1e3eb',
          200: '#a3c7d7',
          300: '#75abc3',
          400: '#478faf',
          500: '#19739b',
          600: '#145c7c',
          700: '#0f455d',
          800: '#0a2e3e',
          900: '#05171f',
        },
        secondary: {
          50: '#f0f9f0',
          100: '#d9f0d9',
          200: '#b3e1b3',
          300: '#8dd28d',
          400: '#67c367',
          500: '#41b441',
          600: '#349034',
          700: '#276c27',
          800: '#1a481a',
          900: '#0d240d',
        },
        accent: {
          50: '#fff5f5',
          100: '#ffe0e0',
          200: '#ffc1c1',
          300: '#ffa2a2',
          400: '#ff8383',
          500: '#ff6464',
          600: '#cc5050',
          700: '#993c3c',
          800: '#662828',
          900: '#331414',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-in-out',
        'fade-in-up': 'fadeInUp 0.6s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
