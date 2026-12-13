/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      screens: { '3xl': '1800px' },
      colors: {
        brand: { DEFAULT: '#0057FF', dark: '#0047D1', soft: '#F5F8FF' },
        ink: { DEFAULT: '#191919', soft: '#696969', mute: '#959595', gray: '#707070' },
        canvas: '#F9F9F9',
        accentred: '#EB1000',
        line: '#E8E8E8',
      },
      fontFamily: {
        sans: ['"Archivo"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        display: ['"Archivo"', '"Helvetica Neue"', 'Helvetica', 'Arial', 'sans-serif'],
        // Free stand-in for Adobe Clean (used by the reference's Resources pages)
        clean: ['"Source Sans 3"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      borderRadius: { card: '8px' },
      boxShadow: {
        pop: '0 8px 32px rgba(0,0,0,0.12)',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: { fadeIn: 'fadeIn .15s ease-out', slideUp: 'slideUp .2s ease-out' },
    },
  },
  plugins: [],
}
