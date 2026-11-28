/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: 'rgb(var(--theme-bg-rgb) / <alpha-value>)',
        secondaryBg: '#111111',
        cardBg: 'rgb(var(--theme-card-rgb) / <alpha-value>)',
        cardHover: '#1c1c1c',
        accentOrange: 'rgb(var(--theme-primary-rgb) / <alpha-value>)',
        accentOrangeBright: 'rgb(var(--theme-bright-rgb) / <alpha-value>)',
        accentOrangeDark: 'rgb(var(--theme-dark-rgb) / <alpha-value>)',
        accentRed: 'rgb(var(--theme-primary-rgb) / <alpha-value>)', // alias for compatibility
        accentRedLight: 'rgb(var(--theme-bright-rgb) / <alpha-value>)',
      },
      fontFamily: {
        bebas: ['"Bebas Neue"', 'sans-serif'],
        poppins: ['"Poppins"', 'sans-serif'],
        script: ['"Alex Brush"', 'cursive'],
        sans: ['"Poppins"', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
        'orange-glow': '0 0 35px rgba(var(--theme-primary-commas), 0.25)',
        'orange-glow-lg': '0 0 70px rgba(var(--theme-primary-commas), 0.35)',
        'red-glow': '0 0 35px rgba(var(--theme-primary-commas), 0.25)',
        'red-glow-lg': '0 0 70px rgba(var(--theme-primary-commas), 0.35)',
      },
      backdropBlur: {
        'glass': '16px',
      },
    },
  },
  plugins: [],
}
