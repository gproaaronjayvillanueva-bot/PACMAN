/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        arcade: ['"Trebuchet MS"', 'Verdana', 'sans-serif']
      },
      boxShadow: {
        neon: '0 0 24px rgba(0, 194, 255, .45), inset 0 0 18px rgba(0, 194, 255, .16)',
        gold: '0 0 18px rgba(255, 221, 64, .55)'
      }
    }
  },
  plugins: []
};
