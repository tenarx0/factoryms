/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Cairo', 'system-ui', 'sans-serif'] },
      colors: {
        bg:      '#080d14',
        surface: '#0d1219',
        card:    '#111825',
        border:  '#1a2233',
        muted:   '#8896b0',
      },
    },
  },
  plugins: [],
}
