/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#0B3B95',       // Primary Royal Blue
          darkBlue: '#062054',   // Deep Navy Blue
          lightBlue: '#1E60D5',  // Vibrant Sport Blue
          iceBlue: '#EBF2FF',    // Clean subtle ice background
          accent: '#0052FF',
          navy: '#0A1828'
        }
      },
      fontFamily: {
        sans: ['"Noto Sans Lao"', 'Inter', 'system-ui', 'sans-serif'],
        lao: ['"Noto Sans Lao"', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
