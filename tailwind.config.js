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
          50: '#f2f8f5',
          100: '#deeee6',
          200: '#bdddd0',
          300: '#93c5b2',
          400: '#63a890',
          500: '#3d8c72',
          600: '#2a705b',
          700: '#215747',
          800: '#1b463a',
          900: '#153930',
          950: '#0a201b',
        },
        earth: {
          50: '#faf8f5',
          100: '#f4f0e8',
          200: '#e7e0d1',
          300: '#d5c7b0',
          400: '#bda88a',
          500: '#a38a6a',
          600: '#8c7253',
          700: '#705a42',
          800: '#5c4a38',
          900: '#4c3e30',
        },
        gold: {
          50: '#fdfbf2',
          100: '#fbf5dc',
          200: '#f6e7b4',
          300: '#eed283',
          400: '#e5bb54',
          500: '#d79f2d',
          600: '#be8022',
          700: '#975d1d',
          800: '#7c4b1d',
          900: '#683f1d',
          950: '#3d200c',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Outfit', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)',
        'card': '0 2px 8px -2px rgba(15, 23, 42, 0.06), 0 4px 16px -4px rgba(15, 23, 42, 0.04)',
        'ticket': '0 4px 20px -2px rgba(15, 23, 42, 0.08), 0 12px 32px -4px rgba(15, 23, 42, 0.06)',
        'emerald-glow': '0 4px 24px -2px rgba(16, 185, 129, 0.18)',
        'gold-glow': '0 4px 24px -2px rgba(217, 149, 14, 0.22)',
      },
      backgroundImage: {
        'emerald-gold-mesh': 'radial-gradient(at 0% 0%, rgba(16, 185, 129, 0.08) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(217, 149, 14, 0.09) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(5, 150, 105, 0.05) 0px, transparent 60%)',
        'hero-emerald-gold': 'linear-gradient(135deg, #051a14 0%, #0a2d23 45%, #103f32 75%, #184639 100%)',
      },
    },
  },
  plugins: [],
}
