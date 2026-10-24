/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Harvest Fresh Palette
        forest: {
          50: '#F0F7F2',
          100: '#DCEDE2',
          200: '#BCDEC8',
          300: '#92C8A7',
          400: '#5BA97D',
          500: '#2E8752', // Fresh green accent
          600: '#227244',
          700: '#1B5E39',
          800: '#185B3A', // Primary forest green
          900: '#12452C',
          950: '#0A291A',
        },
        fresh: {
          DEFAULT: '#2E8752', // Fresh green
          hover: '#257245',
          light: '#EAF5EE',
        },
        mango: {
          50: '#FEF9ED',
          100: '#FDF1D3',
          200: '#FBE2A5',
          300: '#F8CE70',
          400: '#F6B832', // Mango yellow accent
          500: '#E4A018',
          600: '#C68010',
          700: '#9E5D10',
          800: '#814A14',
          900: '#6C3D15',
        },
        tomato: {
          50: '#FDF3EE',
          100: '#FCE3D8',
          200: '#F8C4B0',
          300: '#F29F81',
          400: '#E96B3A', // Tomato orange high-emphasis
          500: '#D54F1C',
          600: '#B83B13',
          700: '#922E13',
        },
        cream: {
          50: '#FFFCF6',
          100: '#FFF8E9', // Primary warm cream page background
          200: '#FBF0D8',
          300: '#F4E3C1',
          400: '#E7CCA0',
          500: '#D4B07C',
        },
        charcoal: {
          700: '#3D443C',
          800: '#2E352D',
          900: '#242923', // Main text
          950: '#181D17',
        },
        wa: {
          DEFAULT: '#25D366', // Authentic WhatsApp green
          dark: '#1EBE5D',
          hover: '#1DA851',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 2px 8px -1px rgba(24, 91, 58, 0.06), 0 1px 3px -1px rgba(0, 0, 0, 0.04)',
        'soft': '0 4px 16px -2px rgba(24, 91, 58, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'soft-lg': '0 10px 28px -4px rgba(24, 91, 58, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 16px 36px -6px rgba(24, 91, 58, 0.16), 0 6px 16px -4px rgba(0, 0, 0, 0.05)',
        'nav-btn': '0 2px 4px rgba(24, 91, 58, 0.04)',
      }
    },
  },
  plugins: [],
}
