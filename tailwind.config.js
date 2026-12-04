/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Refined Emerald & Warm Ivory Design Tokens
        forest: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981', // Accent green
          600: '#059669',
          700: '#047857', // Secondary green
          800: '#064E3B', // Primary emerald
          900: '#053E2F',
          950: '#03291F',
        },
        fresh: {
          DEFAULT: '#10B981', // Accent green
          hover: '#047857',   // Secondary green
          light: '#ECFDF5',
        },
        mango: {
          50: '#FCF8EE',
          100: '#F7EDD4',
          200: '#EFDAA8',
          300: '#E3C27B',
          400: '#D4A853', // Premium gold accent
          500: '#C29239',
          600: '#A17424',
          700: '#7D571A',
          800: '#5F4215',
          900: '#473110',
        },
        tomato: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#EF4444',
          500: '#DC2626',
          600: '#B91C1C',
          700: '#991B1B',
        },
        cream: {
          50: '#FCFBF8',
          100: '#F8F7F2', // Warm ivory background
          200: '#EFECE3',
          300: '#E2E8E4', // Border colour
          400: '#CBD5CE',
          500: '#94A3B8',
        },
        charcoal: {
          700: '#64748B', // Secondary text
          800: '#33413D',
          900: '#172522', // Primary text
          950: '#0F1917',
        },
        line: {
          DEFAULT: '#E2E8E4',
        },
        wa: {
          DEFAULT: '#25D366',
          dark: '#1EBE5D',
          hover: '#1DA851',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 1px 3px 0 rgba(23, 37, 34, 0.05), 0 1px 2px -1px rgba(23, 37, 34, 0.04)',
        'soft': '0 4px 14px -2px rgba(6, 78, 59, 0.08), 0 2px 6px -2px rgba(23, 37, 34, 0.04)',
        'soft-lg': '0 12px 28px -6px rgba(6, 78, 59, 0.12), 0 4px 10px -2px rgba(23, 37, 34, 0.05)',
        'card-hover': '0 12px 24px -6px rgba(6, 78, 59, 0.12), 0 4px 10px -2px rgba(23, 37, 34, 0.04)',
        'nav-btn': '0 1px 2px rgba(23, 37, 34, 0.04)',
      },
    },
  },
  plugins: [],
};
