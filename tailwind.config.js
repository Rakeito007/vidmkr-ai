/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          600: '#7C3AED', // violet-600
        },
        accent: {
          500: '#EC4899', // pink-500
        },
        background: {
          page: '#0B1220',
          card: '#111827',
        },
        text: {
          primary: '#E5E7EB',
        },
      },
    },
  },
  plugins: [],
}
