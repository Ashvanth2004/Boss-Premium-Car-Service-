/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        racing: '#FFD000',
        racingDark: '#E5B800',
        charcoal: '#0D0D0D',
        charcoalLight: '#161616',
        brand: {
          50: '#fffbeb',
          100: '#fef3c7',
          500: '#FFD000',
          600: '#E5B800',
          700: '#b45309',
          900: '#161616',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
