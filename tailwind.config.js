/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/index.html",
    "./app/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#FF5722',
          orangeHover: '#E64A19',
          dark: '#09090B',
          grayDark: '#18181B',
          grayMuted: '#71717A',
          borderLight: '#ECECEC',
          bgLight: '#FAFAFA',
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
