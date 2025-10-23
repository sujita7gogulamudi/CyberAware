/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./App.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./services/**/*.{js,ts,jsx,tsx}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-primary': 'rgb(var(--color-primary))',
        'brand-secondary': 'rgb(var(--color-secondary))',
        'brand-accent': 'rgb(var(--color-accent))',
        'brand-light': 'rgb(var(--color-text-base))',
        'brand-subtle': 'rgb(var(--color-text-subtle))',
        'brand-accent-contrast': 'rgb(var(--color-accent-contrast))',
      },
      fontFamily: {
        'sans': ['Space Mono', 'monospace'],
        'mono': ['Space Mono', 'monospace'],
        'display': ['Oxanium', 'sans-serif'],
      },
    },
  },
  plugins: [],
}